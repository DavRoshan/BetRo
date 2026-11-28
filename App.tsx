import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import TrackPlayer, { State } from 'react-native-track-player';
import AppProviders from './src/app/providers/AppProviders';
import RootNavigator from './src/app/navigation/RootNavigator';
import { useAppDispatch, useAppSelector } from './src/store';
import { setProgress, setIsPlaying, setCurrentSong } from './src/store/slices/playerSlice';
import audioService from './src/features/audio/audioService';

const PlaybackSync = () => {
  const dispatch = useAppDispatch();
  const currentSongId = useAppSelector(state => state.player.currentSong?.id);

  useEffect(() => {
    // Poll progress and active track safely
    const interval = setInterval(async () => {
      try {
        const [progress, state, activeIndex] = await Promise.all([
          TrackPlayer.getProgress(),
          TrackPlayer.getPlaybackState(),
          TrackPlayer.getActiveTrackIndex(),
        ]);
        dispatch(
          setProgress({
            position: progress.position,
            duration: progress.duration,
          })
        );
        dispatch(setIsPlaying(state.state === State.Playing));

        if (typeof activeIndex === 'number') {
          const activeSong = audioService.syncActiveTrackIndex(activeIndex);
          if (activeSong && activeSong.id !== currentSongId) {
            dispatch(setCurrentSong(activeSong));
          }
        }
      } catch (_e) {}
    }, 500);

    return () => clearInterval(interval);
  }, [dispatch, currentSongId]);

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

