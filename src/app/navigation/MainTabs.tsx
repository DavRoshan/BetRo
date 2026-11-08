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
import { colors } from '../../theme/colors';
import HomeScreen from '../../screens/home/HomeScreen';
import LibraryScreen from '../../screens/library/LibraryScreen';
import SearchScreen from '../../screens/search/SearchScreen';
import PlaylistsScreen from '../../screens/playlists/PlaylistsScreen';
import SettingsScreen from '../../screens/settings/SettingsScreen';
import MiniPlayer from '../../components/player/MiniPlayer';

const Tab = createBottomTabNavigator<MainTabParamList>();

export const MainTabs = ({ navigation }: any) => {
  return (
    <View style={styles.container}>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: styles.tabBar,
          tabBarActiveTintColor: colors.primaryLight,
          tabBarInactiveTintColor: colors.inactiveTabIcon,
          tabBarLabelStyle: styles.tabBarLabel,
        }}
      >
        <Tab.Screen
          name="HomeTab"
          component={HomeScreen}
          options={{
            tabBarLabel: 'Home',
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

      {/* Floating persistent MiniPlayer positioned above the tab bar */}
      <View style={styles.miniPlayerWrapper}>
        <MiniPlayer onPress={() => navigation.navigate('Player')} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    position: 'relative',
  },
  tabBar: {
    backgroundColor: '#0F0F17',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    height: 60,
    paddingBottom: 8,
    paddingTop: 6,
  },
  tabBarLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  miniPlayerWrapper: {
    position: 'absolute',
    bottom: 60,
    left: 0,
    right: 0,
  },
});

export default MainTabs;

