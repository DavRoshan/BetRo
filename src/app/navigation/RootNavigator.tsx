import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types';
import { useTheme } from '../../theme/useTheme';
import SplashScreen from '../../screens/splash/SplashScreen';
import MainTabs from './MainTabs';
import PlayerScreen from '../../screens/player/PlayerScreen';
import QueueScreen from '../../screens/queue/QueueScreen';
import LyricsScreen from '../../screens/lyrics/LyricsScreen';
import EqualizerScreen from '../../screens/equalizer/EqualizerScreen';
import AppearanceScreen from '../../screens/settings/AppearanceScreen';
import PlaylistsScreen from '../../screens/playlists/PlaylistsScreen';
import AlbumDetailScreen from '../../screens/albums/AlbumDetailScreen';
import ArtistDetailScreen from '../../screens/artists/ArtistDetailScreen';
import FolderDetailScreen from '../../screens/folders/FolderDetailScreen';
import PlaylistDetailScreen from '../../screens/playlists/PlaylistDetailScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator = () => {
  const { colors } = useTheme();

  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="MainTabs" component={MainTabs} />
      <Stack.Screen
        name="Player"
        component={PlayerScreen}
        options={{
          animation: 'slide_from_bottom',
          presentation: 'modal',
        }}
      />
      <Stack.Screen
        name="Queue"
        component={QueueScreen}
        options={{ animation: 'slide_from_bottom' }}
      />
      <Stack.Screen
        name="Lyrics"
        component={LyricsScreen}
        options={{ animation: 'slide_from_bottom' }}
      />
      <Stack.Screen name="Equalizer" component={EqualizerScreen} />
      <Stack.Screen name="Appearance" component={AppearanceScreen} />
      <Stack.Screen name="Playlists" component={PlaylistsScreen} />
      <Stack.Screen name="AlbumDetail" component={AlbumDetailScreen} />
      <Stack.Screen name="ArtistDetail" component={ArtistDetailScreen} />
      <Stack.Screen name="FolderDetail" component={FolderDetailScreen} />
      <Stack.Screen name="PlaylistDetail" component={PlaylistDetailScreen} />
    </Stack.Navigator>
  );
};

export default RootNavigator;
