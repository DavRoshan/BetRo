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
 * Floating iOS 26 Liquid Glass dock navigation bar with an animated sliding
 * glass pill indicator and hide-on-scroll-down / show-on-scroll-up behavior.
 */
export const GlassNavigationBar: React.FC<BottomTabBarProps> = ({
  state,
  navigation,
}) => {
  const { colors, isDark, reduceMotion } = useTheme();
  const scrollNav = useScrollNav();
  const insets = useSafeAreaInsets();
  const bottomMargin = Math.max(10, insets.bottom + 4);
  const [barWidth, setBarWidth] = useState(0);
  const indicatorX = useRef(new Animated.Value(0)).current;

  const tabCount = state.routes.length || 4;
  const innerWidth = Math.max(0, barWidth - 12);
  const pillWidth = innerWidth / tabCount;

  useEffect(() => {
    if (pillWidth <= 0) {return;}
    const targetX = state.index * pillWidth;
    if (reduceMotion) {
      indicatorX.setValue(targetX);
    } else {
      Animated.spring(indicatorX, {
        toValue: targetX,
        useNativeDriver: true,
        tension: 240,
        friction: 20,
      }).start();
    }
  }, [state.index, pillWidth, reduceMotion, indicatorX]);

  return (
    <Animated.View
      onLayout={e => setBarWidth(e.nativeEvent.layout.width)}
      style={[
        styles.outerBar,
        {
          bottom: bottomMargin,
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
      {/* Top specular glass sheen */}
      <View
        pointerEvents="none"
        style={[
          styles.topSheen,
          isDark ? styles.topSheenDark : styles.topSheenLight,
        ]}
      />

      {/* Sliding Liquid Glass Pill Indicator */}
      {pillWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.slidingPill,
            {
              width: pillWidth,
              backgroundColor: colors.primaryGlow,
              borderColor: colors.glassBorderTop,
              transform: [{ translateX: indicatorX }],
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
            scaleTo={0.93}
            haptic
            style={styles.tabItem}
          >
            <Icon
              size={20}
              color={isFocused ? colors.activeTabIcon : colors.inactiveTabIcon}
              strokeWidth={isFocused ? 2.4 : 1.8}
            />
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
  );
};

const styles = StyleSheet.create({
  outerBar: {
    position: 'absolute',
    left: 14,
    right: 14,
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
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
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
