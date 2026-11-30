import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Home, Search, Library, Settings, ListMusic } from 'lucide-react-native';
import { useTheme } from '../../theme/useTheme';
import { useScrollNav } from '../../theme/scrollNavContext';
import { useAppSelector } from '../../store';
import { glassTokens, radii, shadows, spacing, typography } from '../../theme/tokens';
import WaterButton from '../../components/common/WaterButton';

const TAB_META: Record<string, { label: string; Icon: any }> = {
  HomeTab: { label: 'Home', Icon: Home },
  SearchTab: { label: 'Search', Icon: Search },
  LibraryTab: { label: 'Library', Icon: Library },
  SettingsTab: { label: 'Settings', Icon: Settings },
};

/**
 * Liquid Glass Split Bottom Dock:
 * Left floating glass pill with active [Icon + Label] capsule & inactive outline icons,
 * plus detached right circular Queue glass button with count badge.
 */
export const GlassNavigationBar: React.FC<BottomTabBarProps> = ({
  state,
  navigation,
}) => {
  const { colors, reduceMotion, reduceTransparency, appearance } = useTheme();
  const scrollNav = useScrollNav();
  const insets = useSafeAreaInsets();
  const queueCount = useAppSelector(s => s.player.queue.length);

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
      <View style={[styles.dockRow, isFullBar && styles.dockRowFull]}>
        {/* Main Floating Glass Pill */}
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
                  outputRange: [1, 1.05],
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
                style={[
                  styles.tabItem,
                  isFocused ? styles.tabItemFocused : styles.tabItemIdle,
                  isFocused && {
                    backgroundColor: colors.glassFillStrong,
                    borderTopColor: colors.glassBorderLight,
                    borderLeftColor: colors.glassBorderLight,
                    borderRightColor: colors.glassBorderDim,
                    borderBottomColor: colors.glassBorderDim,
                  },
                ]}
              >
                <Animated.View style={{ transform: [{ scale: iconScale }] }}>
                  <Icon
                    size={21}
                    color={isFocused ? colors.textPrimary : colors.textSecondary}
                    fill={isFocused ? colors.textPrimary : 'transparent'}
                    strokeWidth={isFocused ? 2.1 : 1.8}
                  />
                </Animated.View>
                {isFocused && appearance.navBarShowLabels && (
                  <Text
                    style={[styles.tabLabel, { color: colors.textPrimary }]}
                    numberOfLines={1}
                  >
                    {meta.label}
                  </Text>
                )}
              </WaterButton>
            );
          })}
        </View>

        {/* Detached Right Circular Glass Queue Button */}
        {!isFullBar && (
          <WaterButton
            onPress={() =>
              navigation.navigate(queueCount > 0 ? 'Queue' : 'LibraryTab')
            }
            scaleTo={0.95}
            haptic
            accessibilityLabel="Up Next Queue"
            style={[
              styles.queueCircle,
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
            <ListMusic size={22} color={colors.textPrimary} />
            {queueCount > 0 && (
              <View style={[styles.badge, { backgroundColor: colors.accent }]}>
                <Text
                  style={[styles.badgeText, { color: colors.textPrimary }]}
                  numberOfLines={1}
                >
                  {queueCount > 99 ? '99' : queueCount}
                </Text>
              </View>
            )}
          </WaterButton>
        )}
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
  dockRow: {
    width: '100%',
    maxWidth: spacing.navBarMaxWidth,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
  },
  dockRowFull: {
    maxWidth: '100%',
    gap: 0,
  },
  outerBar: {
    flex: 1,
    height: spacing.navBarHeight,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.pill,
    borderWidth: 1,
    padding: 6,
    overflow: 'hidden',
    gap: 4,
  },
  outerBarFull: {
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
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    gap: 6,
  },
  tabItemFocused: {
    flex: 1.75,
    borderWidth: 1,
    paddingHorizontal: spacing.sm + 2,
  },
  tabItemIdle: {
    flex: 1,
  },
  tabLabel: {
    ...typography.tabLabel,
  },
  queueCircle: {
    width: spacing.navBarHeight,
    height: spacing.navBarHeight,
    borderRadius: radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: 10,
    right: 10,
    minWidth: 18,
    height: 18,
    borderRadius: radii.pill,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    ...typography.caption,
    fontSize: 10,
    fontWeight: '700',
  },
});

export default GlassNavigationBar;
