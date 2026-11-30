import React from 'react';
import { View, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MainTabParamList } from '../../types';
import { useTheme } from '../../theme/useTheme';
import { spacing } from '../../theme/tokens';
import HomeScreen from '../../screens/home/HomeScreen';
import LibraryScreen from '../../screens/library/LibraryScreen';
import SearchScreen from '../../screens/search/SearchScreen';
import SettingsScreen from '../../screens/settings/SettingsScreen';
import MiniPlayer from '../../components/player/MiniPlayer';
import GlassNavigationBar from './GlassNavigationBar';
import { ScrollNavProvider } from '../../theme/scrollNavContext';

const Tab = createBottomTabNavigator<MainTabParamList>();

const renderGlassTabBar = (props: any) => <GlassNavigationBar {...props} />;

export const MainTabs = ({ navigation }: any) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const miniPlayerBottom =
    Math.max(insets.bottom, 4) +
    spacing.navBarBottomOffset +
    spacing.navBarHeight +
    spacing.miniPlayerGap;

  return (
    <ScrollNavProvider>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Tab.Navigator
          tabBar={renderGlassTabBar}
          screenOptions={{
            headerShown: false,
          }}
        >
          <Tab.Screen name="HomeTab" component={HomeScreen} />
          <Tab.Screen name="SearchTab" component={SearchScreen} />
          <Tab.Screen name="LibraryTab" component={LibraryScreen} />
          <Tab.Screen name="SettingsTab" component={SettingsScreen} />
        </Tab.Navigator>

        <View
          pointerEvents="box-none"
          style={[styles.miniPlayerWrapper, { bottom: miniPlayerBottom }]}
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
    left: spacing.navBarSideMargin,
    right: spacing.navBarSideMargin,
    alignItems: 'center',
  },
});

export default MainTabs;
