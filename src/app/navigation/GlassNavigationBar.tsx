import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Home, Search, Library, Settings } from 'lucide-react-native';
import { useTheme } from '../../theme/useTheme';
import { useScrollNav } from '../../theme/scrollNavContext';
import { glassTokens, radii, shadows, spacing, typography } from '../../theme/tokens';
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
  const [barWidth, setBarWidth] = useState(0);

  const indicatorX = useRef(new Animated.Value(0)).current;
  const indicatorStretch = useRef(new Animated.Value(1)).current;
  const tabFocusAnims = useRef(
    state.routes.map((_, idx) => new Animated.Value(idx === state.index ? 1 : 0))
  ).current;

  const tabCount = state.routes.length || 4;
  const innerPadding = 6;
  const innerWidth = Math.max(0, barWidth - innerPadding * 2);
  const pillWidth = innerWidth / tabCount;

  useEffect(() => {
    if (pillWidth > 0) {
      const targetX = state.index * pillWidth;
      if (reduceMotion) {
        indicatorX.setValue(targetX);
        indicatorStretch.setValue(1);
      } else {
        Animated.parallel([
          Animated.spring(indicatorX, {
            toValue: targetX,
            useNativeDriver: true,
            tension: glassTokens.springTension,
            friction: glassTokens.springFriction,
          }),
          Animated.sequence([
            Animated.timing(indicatorStretch, {
              toValue: 1.1,
              duration: 120,
              useNativeDriver: true,
            }),
            Animated.spring(indicatorStretch, {
              toValue: 1,
              useNativeDriver: true,
              tension: glassTokens.springTension,
              friction: 14,
            }),
          ]),
        ]).start();
      }
    }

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
  }, [state.index, pillWidth, reduceMotion, indicatorX, indicatorStretch, tabFocusAnims]);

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
        onLayout={e => setBarWidth(e.nativeEvent.layout.width)}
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

        {pillWidth > 0 && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.slidingPill,
              {
                width: pillWidth,
                backgroundColor: colors.glassFillStrong,
                borderTopColor: colors.glassBorderLight,
                borderLeftColor: colors.glassBorderLight,
                borderRightColor: colors.glassBorderDim,
                borderBottomColor: colors.glassBorderDim,
                transform: [
                  { translateX: indicatorX },
                  { scaleX: indicatorStretch },
                ],
              },
            ]}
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
          const labelOpacity = focusAnim
            ? focusAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.72, 1],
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
              scaleTo={0.96}
              haptic
              accessibilityLabel={meta.label}
              style={styles.tabItem}
            >
              <Animated.View style={{ transform: [{ scale: iconScale }] }}>
                <Icon
                  size={21}
                  color={isFocused ? colors.textPrimary : colors.textSecondary}
                  fill={isFocused ? colors.accentSoft : 'transparent'}
                  strokeWidth={isFocused ? 2.2 : 1.8}
                />
              </Animated.View>
              {appearance.navBarShowLabels && (
                <Animated.Text
                  style={[
                    styles.tabLabel,
                    {
                      opacity: labelOpacity,
                      color: isFocused ? colors.textPrimary : colors.textSecondary,
                    },
                  ]}
                  numberOfLines={1}
                >
                  {meta.label}
                </Animated.Text>
              )}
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
  slidingPill: {
    position: 'absolute',
    top: 6,
    bottom: 6,
    left: 6,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  tabItem: {
    flex: 1,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
  },
  tabLabel: {
    ...typography.tabLabel,
    marginTop: 2,
  },
});

export default GlassNavigationBar;
