import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Home, Search, Library, Settings } from 'lucide-react-native';
import { useTheme } from '../../theme/useTheme';
import { useScrollNav } from '../../theme/scrollNavContext';
import { glassTokens, radii, shadows, spacing } from '../../theme/tokens';
import WaterButton from '../../components/common/WaterButton';

const TAB_META: Record<string, { label: string; Icon: any }> = {
  HomeTab: { label: 'Home', Icon: Home },
  SearchTab: { label: 'Search', Icon: Search },
  LibraryTab: { label: 'Library', Icon: Library },
  SettingsTab: { label: 'Settings', Icon: Settings },
};

/**
 * Stitch Liquid Glass Acoustic Floating Capsule Bottom Navigation Bar:
 * 4 equal tabs (Home, Search, Library, Settings) with Icon above Label,
 * sliding glass highlight pill, spring animation, and safe-area positioning.
 */
export const GlassNavigationBar: React.FC<BottomTabBarProps> = ({
  state,
  navigation,
}) => {
  const { colors, reduceMotion, reduceTransparency, appearance } = useTheme();
  const scrollNav = useScrollNav();
  const insets = useSafeAreaInsets();
  const isFullBar = appearance.navBarStyle === 'bar';
  const bottomMargin = isFullBar
    ? Math.max(insets.bottom, 0)
    : Math.max(insets.bottom, 4) + spacing.navBarBottomOffset;

  const tabFocusAnims = useRef(
    state.routes.map((_, idx) => new Animated.Value(idx === state.index ? 1 : 0))
  ).current;

  useEffect(() => {
    tabFocusAnims.forEach((anim, idx) => {
      const target = idx === state.index ? 1 : 0;
      if (reduceMotion) {
        anim.setValue(target);
      } else {
        Animated.spring(anim, {
          toValue: target,
          useNativeDriver: true,
          tension: glassTokens.springTension,
          friction: glassTokens.springFriction,
        }).start();
      }
    });
  }, [state.index, reduceMotion, tabFocusAnims]);

  const navBg =
    reduceTransparency || appearance.navBarColorMode === 'solid'
      ? colors.backgroundElevated
      : appearance.navBarColorMode === 'accent'
      ? colors.accentSoft
      : colors.glassDock;

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.dockHost,
        isFullBar && styles.dockHostFull,
        { bottom: bottomMargin },
      ]}
    >
      <View
        style={[
          styles.outerBar,
          isFullBar && styles.outerBarFull,
          shadows.glass,
          {
            backgroundColor: navBg,
            borderTopColor: colors.glassBorderLight,
            borderLeftColor: colors.glassBorderLight,
            borderRightColor: colors.glassBorderDim,
            borderBottomColor: colors.glassBorderDim,
          },
        ]}
      >
        {!reduceTransparency && (
          <View
            pointerEvents="none"
            style={[styles.topReflection, { backgroundColor: colors.glassFill }]}
          />
        )}

        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const meta = TAB_META[route.name] || { label: route.name, Icon: Home };
          const Icon = meta.Icon;
          const focusAnim = tabFocusAnims[index];

          const iconScale = focusAnim
            ? focusAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [1, 1.08],
              })
            : 1;

          const onPress = () => {
            scrollNav?.showTabBar();
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <WaterButton
              key={route.key}
              onPress={onPress}
              scaleTo={0.94}
              haptic
              accessibilityLabel={meta.label}
              style={styles.tabItem}
            >
              <Animated.View
                style={[
                  styles.circleSlot,
                  isFocused
                    ? [
                        shadows.accentGlow,
                        {
                          backgroundColor: colors.accent,
                          shadowColor: colors.accent,
                          borderColor: colors.accent,
                        },
                      ]
                    : {
                        backgroundColor: colors.glassFill,
                        borderColor: colors.glassBorderDim,
                      },
                  { transform: [{ scale: iconScale }] },
                ]}
              >
                <Icon
                  size={21}
                  color={isFocused ? colors.onAccent : colors.textSecondary}
                  strokeWidth={isFocused ? 2.3 : 1.8}
                />
              </Animated.View>
            </WaterButton>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  dockHost: {
    position: 'absolute',
    left: spacing.navBarSideMargin,
    right: spacing.navBarSideMargin,
    alignItems: 'center',
    zIndex: 50,
  },
  dockHostFull: {
    left: 0,
    right: 0,
  },
  outerBar: {
    width: '100%',
    maxWidth: spacing.navBarMaxWidth,
    height: spacing.navBarHeight,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.pill,
    borderWidth: 1,
    padding: 6,
    overflow: 'hidden',
  },
  outerBarFull: {
    maxWidth: '100%',
    borderRadius: 0,
    borderLeftWidth: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  topReflection: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '44%',
    opacity: 0.45,
  },
  tabItem: {
    flex: 1,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
  },
  circleSlot: {
    width: 48,
    height: 48,
    borderRadius: radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default GlassNavigationBar;
