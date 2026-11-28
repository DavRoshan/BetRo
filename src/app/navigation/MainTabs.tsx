import React from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Home, Search, Library, Settings } from 'lucide-react-native';
import { MainTabParamList } from '../../types';
import { useTheme } from '../../theme/useTheme';
import HomeScreen from '../../screens/home/HomeScreen';
import LibraryScreen from '../../screens/library/LibraryScreen';
import SearchScreen from '../../screens/search/SearchScreen';
import SettingsScreen from '../../screens/settings/SettingsScreen';
import MiniPlayer from '../../components/player/MiniPlayer';
import WaterButton from '../../components/common/WaterButton';
import GlassNavigationBar from './GlassNavigationBar';
import { ScrollNavProvider } from '../../theme/scrollNavContext';

const Tab = createBottomTabNavigator<MainTabParamList>();

const SIDEBAR_ITEMS: { key: keyof MainTabParamList; label: string; Icon: any }[] = [
  { key: 'HomeTab', label: 'Listen Now', Icon: Home },
  { key: 'SearchTab', label: 'Search', Icon: Search },
  { key: 'LibraryTab', label: 'Library', Icon: Library },
  { key: 'SettingsTab', label: 'Settings', Icon: Settings },
];

const renderGlassTabBar = (props: any) => <GlassNavigationBar {...props} />;

const renderGlassSidebar = (props: any, colors: any) => (
  <View
    style={[
      styles.sidebar,
      {
        backgroundColor: colors.glassStrong,
        borderColor: colors.glassBorder,
      },
    ]}
  >
    <Text style={[styles.sidebarBrand, { color: colors.textPrimary }]}>Rosh</Text>
    {SIDEBAR_ITEMS.map((item, idx) => {
      const focused = props.state.index === idx;
      const Icon = item.Icon;
      return (
        <WaterButton
          key={item.key}
          onPress={() => props.navigation.navigate(item.key)}
          style={[
            styles.sidebarItem,
            focused && { backgroundColor: colors.primaryGlow },
          ]}
        >
          <Icon
            size={18}
            color={focused ? colors.activeTabIcon : colors.inactiveTabIcon}
          />
          <Text
            style={[
              styles.sidebarLabel,
              focused ? styles.sidebarLabelFocused : styles.sidebarLabelDefault,
              {
                color: focused ? colors.textPrimary : colors.textSecondary,
              },
            ]}
          >
            {item.label}
          </Text>
        </WaterButton>
      );
    })}
  </View>
);

export const MainTabs = ({ navigation }: any) => {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isTablet = width >= 768;
  const miniPlayerBottom = isTablet ? 14 : Math.max(82, insets.bottom + 76);

  return (
    <ScrollNavProvider>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Tab.Navigator
          tabBar={props =>
            isTablet ? renderGlassSidebar(props, colors) : renderGlassTabBar(props)
          }
          screenOptions={{
            headerShown: false,
          }}
        >
          <Tab.Screen name="HomeTab" component={HomeScreen} />
          <Tab.Screen name="SearchTab" component={SearchScreen} />
          <Tab.Screen name="LibraryTab" component={LibraryScreen} />
          <Tab.Screen name="SettingsTab" component={SettingsScreen} />
        </Tab.Navigator>

        {/* Floating Apple Music Liquid-Glass MiniPlayer */}
        <View
          style={[
            styles.miniPlayerWrapper,
            isTablet ? styles.miniPlayerTablet : styles.miniPlayerMobile,
            { bottom: miniPlayerBottom },
          ]}
        >
          <MiniPlayer onPress={() => navigation.navigate('Player')} />
        </View>
      </View>
    </ScrollNavProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  miniPlayerWrapper: {
    position: 'absolute',
    right: 0,
  },
  miniPlayerMobile: {
    left: 0,
  },
  miniPlayerTablet: {
    left: 228,
  },
  sidebar: {
    position: 'absolute',
    top: 12,
    bottom: 12,
    left: 12,
    width: 204,
    borderRadius: 28,
    borderWidth: 1,
    padding: 16,
    zIndex: 10,
  },
  sidebarBrand: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginBottom: 20,
    paddingHorizontal: 8,
  },
  sidebarItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 18,
    marginBottom: 6,
    gap: 12,
  },
  sidebarLabel: {
    fontSize: 15,
  },
  sidebarLabelFocused: {
    fontWeight: '700',
  },
  sidebarLabelDefault: {
    fontWeight: '600',
  },
});

export default MainTabs;
