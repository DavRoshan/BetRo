import React from 'react';
import { Animated, Text, StyleSheet } from 'react-native';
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
 * Floating Apple Music-inspired Liquid Glass bottom navigation bar.
 * Hides smoothly on scroll down and reappears on scroll up.
 */
export const GlassNavigationBar: React.FC<BottomTabBarProps> = ({
  state,
  navigation,
}) => {
  const { colors, reduceMotion } = useTheme();
  const scrollNav = useScrollNav();
  const insets = useSafeAreaInsets();
  const bottomMargin = Math.max(10, insets.bottom + 4);

  return (
    <Animated.View
      style={[
        styles.outerBar,
        {
          bottom: bottomMargin,
          backgroundColor: colors.glassStrong,
          borderColor: colors.glassBorder,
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
            style={[
              styles.tabItem,
              isFocused && { backgroundColor: colors.primaryGlow },
            ]}
          >
            <Icon
              size={20}
              color={isFocused ? colors.activeTabIcon : colors.inactiveTabIcon}
              strokeWidth={isFocused ? 2.4 : 1.9}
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
    left: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderRadius: 32,
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 6,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 18,
    elevation: 12,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: 24,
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
