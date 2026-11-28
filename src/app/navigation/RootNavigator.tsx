import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types';
import SplashScreen from '../../screens/splash/SplashScreen';
import MainTabs from './MainTabs';
import PlayerScreen from '../../screens/player/PlayerScreen';
import QueueScreen from '../../screens/queue/QueueScreen';
import EqualizerScreen from '../../screens/equalizer/EqualizerScreen';
import AlbumDetailScreen from '../../screens/albums/AlbumDetailScreen';
import ArtistDetailScreen from '../../screens/artists/ArtistDetailScreen';
import FolderDetailScreen from '../../screens/folders/FolderDetailScreen';
import PlaylistDetailScreen from '../../screens/playlists/PlaylistDetailScreen';

import { useTheme } from '../../theme/useTheme';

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
      <Stack.Screen name="Queue" component={QueueScreen} />
      <Stack.Screen name="Equalizer" component={EqualizerScreen} />
      <Stack.Screen name="AlbumDetail" component={AlbumDetailScreen} />
      <Stack.Screen name="ArtistDetail" component={ArtistDetailScreen} />
      <Stack.Screen name="FolderDetail" component={FolderDetailScreen} />
      <Stack.Screen name="PlaylistDetail" component={PlaylistDetailScreen} />
    </Stack.Navigator>
  );
};

export default RootNavigator;

