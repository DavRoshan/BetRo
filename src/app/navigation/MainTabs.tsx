import React from 'react';
import { View, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  Home,
  Music2,
  Search,
  ListMusic,
  Settings,
} from 'lucide-react-native';
import { MainTabParamList } from '../../types';
import { useTheme } from '../../theme/useTheme';
import HomeScreen from '../../screens/home/HomeScreen';
import LibraryScreen from '../../screens/library/LibraryScreen';
import SearchScreen from '../../screens/search/SearchScreen';
import PlaylistsScreen from '../../screens/playlists/PlaylistsScreen';
import SettingsScreen from '../../screens/settings/SettingsScreen';
import MiniPlayer from '../../components/player/MiniPlayer';

const Tab = createBottomTabNavigator<MainTabParamList>();

export const MainTabs = ({ navigation }: any) => {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: [
            styles.tabBar,
            {
              backgroundColor: colors.glassStrong,
              borderColor: colors.glassBorder,
              shadowColor: colors.shadowColor,
            },
          ],
          tabBarActiveTintColor: colors.activeTabIcon,
          tabBarInactiveTintColor: colors.inactiveTabIcon,
          tabBarLabelStyle: styles.tabBarLabel,
        }}
      >
        <Tab.Screen
          name="HomeTab"
          component={HomeScreen}
          options={{
            tabBarLabel: 'Listen Now',
            tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
          }}
        />
        <Tab.Screen
          name="LibraryTab"
          component={LibraryScreen}
          options={{
            tabBarLabel: 'Library',
            tabBarIcon: ({ color, size }) => <Music2 size={size} color={color} />,
          }}
        />
        <Tab.Screen
          name="SearchTab"
          component={SearchScreen}
          options={{
            tabBarLabel: 'Search',
            tabBarIcon: ({ color, size }) => <Search size={size} color={color} />,
          }}
        />
        <Tab.Screen
          name="PlaylistsTab"
          component={PlaylistsScreen}
          options={{
            tabBarLabel: 'Playlists',
            tabBarIcon: ({ color, size }) => <ListMusic size={size} color={color} />,
          }}
        />
        <Tab.Screen
          name="SettingsTab"
          component={SettingsScreen}
          options={{
            tabBarLabel: 'Settings',
            tabBarIcon: ({ color, size }) => <Settings size={size} color={color} />,
          }}
        />
      </Tab.Navigator>

      {/* Floating iPhone-style Glass MiniPlayer positioned above the floating glass tab bar */}
      <View style={styles.miniPlayerWrapper}>
        <MiniPlayer onPress={() => navigation.navigate('Player')} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  tabBar: {
    position: 'absolute',
    bottom: 10,
    left: 12,
    right: 12,
    borderRadius: 32,
    borderWidth: 1,
    borderTopWidth: 1,
    height: 62,
    paddingBottom: 8,
    paddingTop: 6,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 16,
    elevation: 10,
  },
  tabBarLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  miniPlayerWrapper: {
    position: 'absolute',
    bottom: 76,
    left: 0,
    right: 0,
  },
});

export default MainTabs;
