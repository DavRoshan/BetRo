import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import TrackPlayer, { Event, State, usePlaybackState, useProgress } from 'react-native-track-player';
import AppProviders from './src/app/providers/AppProviders';
import RootNavigator from './src/app/navigation/RootNavigator';
import { useAppDispatch } from './src/store';
import { setProgress, setIsPlaying } from './src/store/slices/playerSlice';

const PlaybackSync = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    // Poll progress safely
    const interval = setInterval(async () => {
      try {
        const progress = await TrackPlayer.getProgress();
        const state = await TrackPlayer.getPlaybackState();
        dispatch(
          setProgress({
            position: progress.position,
            duration: progress.duration,
          })
        );
        dispatch(setIsPlaying(state.state === State.Playing));
      } catch (_e) {}
    }, 500);

    return () => clearInterval(interval);
  }, [dispatch]);

  return <RootNavigator />;
};

export const App = () => {
  return (
    <AppProviders>
      <StatusBar barStyle="light-content" backgroundColor="#0A0A0F" />
      <PlaybackSync />
    </AppProviders>
  );
};

export default App;

