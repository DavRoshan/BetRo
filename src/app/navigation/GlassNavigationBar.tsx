import React, { useEffect, useRef, useState } from 'react';
import { Animated, Text, StyleSheet, View } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Home, Search, Library, Settings } from 'lucide-react-native';
import { useTheme } from '../../theme/useTheme';
import { useScrollNav } from '../../theme/scrollNavContext';
import WaterButton from '../../components/common/WaterButton';

const TAB_META: Record<string, { label: string; Icon: any }> = {
  HomeTab: { label: 'Home', Icon: Home },
  SearchTab: { label: 'Search', Icon: Search },
  LibraryTab: { label: 'Library', Icon: Library },
  SettingsTab: { label: 'Settings', Icon: Settings },
};

/**
 * iOS 26 style floating Liquid Glass capsule dock (66px height, 18px side margin,
 * 420px max-width centered on tablets) with a liquid-stretching sliding pill,
 * icon bounce, and hide-on-scroll behavior.
 */
export const GlassNavigationBar: React.FC<BottomTabBarProps> = ({
  state,
  navigation,
}) => {
  const { colors, isDark, reduceMotion } = useTheme();
  const scrollNav = useScrollNav();
  const insets = useSafeAreaInsets();
  const bottomMargin = insets.bottom + 12;
  const [barWidth, setBarWidth] = useState(0);
  const indicatorX = useRef(new Animated.Value(0)).current;
  const indicatorStretch = useRef(new Animated.Value(1)).current;
  const iconBounce = useRef(state.routes.map(() => new Animated.Value(1))).current;

  const tabCount = state.routes.length || 4;
  const innerWidth = Math.max(0, barWidth - 12);
  const pillWidth = innerWidth / tabCount;

  useEffect(() => {
    if (pillWidth <= 0) {return;}
    const targetX = state.index * pillWidth;
    if (reduceMotion) {
      indicatorX.setValue(targetX);
      indicatorStretch.setValue(1);
      return;
    }

    Animated.parallel([
      Animated.spring(indicatorX, {
        toValue: targetX,
        useNativeDriver: true,
        tension: 220,
        friction: 18,
      }),
      Animated.sequence([
        Animated.timing(indicatorStretch, {
          toValue: 1.14,
          duration: 130,
          useNativeDriver: true,
        }),
        Animated.spring(indicatorStretch, {
          toValue: 1,
          useNativeDriver: true,
          tension: 240,
          friction: 14,
        }),
      ]),
    ]).start();
  }, [state.index, pillWidth, reduceMotion, indicatorX, indicatorStretch]);

  return (
    <View
      pointerEvents="box-none"
      style={[styles.dockHost, { bottom: bottomMargin }]}
    >
      <Animated.View
        onLayout={e => setBarWidth(e.nativeEvent.layout.width)}
        style={[
          styles.outerBar,
          {
            backgroundColor: colors.glassStrong,
            borderTopColor: colors.glassBorderTop,
            borderLeftColor: colors.glassBorderTop,
            borderRightColor: colors.glassBorderBottom,
            borderBottomColor: colors.glassBorderBottom,
            shadowColor: colors.shadowColor,
            transform: [
              {
                translateY:
                  !reduceMotion && scrollNav ? scrollNav.tabBarTranslateY : 0,
              },
            ],
          },
        ]}
      >
        <View
          pointerEvents="none"
          style={[
            styles.topSheen,
            isDark ? styles.topSheenDark : styles.topSheenLight,
          ]}
        />

        {pillWidth > 0 && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.slidingPill,
              {
                width: pillWidth,
                backgroundColor: colors.primaryGlow,
                borderColor: colors.glassBorderTop,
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

          const onPress = () => {
            scrollNav?.showTabBar();
            if (!reduceMotion && iconBounce[index]) {
              iconBounce[index].setValue(0.84);
              Animated.spring(iconBounce[index], {
                toValue: 1,
                useNativeDriver: true,
                tension: 280,
                friction: 12,
              }).start();
            }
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
              scaleTo={0.95}
              haptic
              style={styles.tabItem}
            >
              <Animated.View
                style={{
                  transform: [{ scale: iconBounce[index] || 1 }],
                }}
              >
                <Icon
                  size={20}
                  color={isFocused ? colors.activeTabIcon : colors.inactiveTabIcon}
                  strokeWidth={isFocused ? 2.5 : 1.8}
                />
              </Animated.View>
              <Text
                style={[
                  styles.tabLabel,
                  isFocused ? styles.tabLabelFocused : styles.tabLabelDefault,
                  {
                    color: isFocused ? colors.activeTabIcon : colors.inactiveTabIcon,
                  },
                ]}
                numberOfLines={1}
              >
                {meta.label}
              </Text>
            </WaterButton>
          );
        })}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  dockHost: {
    position: 'absolute',
    left: 18,
    right: 18,
    alignItems: 'center',
  },
  outerBar: {
    width: '100%',
    maxWidth: 420,
    height: 66,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 34,
    borderWidth: 1,
    padding: 6,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 20,
    elevation: 14,
  },
  topSheen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '45%',
  },
  topSheenDark: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  topSheenLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
  },
  slidingPill: {
    position: 'absolute',
    top: 6,
    bottom: 6,
    left: 6,
    borderRadius: 28,
    borderWidth: 1,
  },
  tabItem: {
    flex: 1,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 28,
  },
  tabLabel: {
    fontSize: 11,
    marginTop: 3,
  },
  tabLabelFocused: {
    fontWeight: '700',
  },
  tabLabelDefault: {
    fontWeight: '600',
  },
});

export default GlassNavigationBar;
