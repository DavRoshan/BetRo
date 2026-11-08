import { useAppDispatch, useAppSelector } from '../store';
import audioService from '../features/audio/audioService';
import {
  setCurrentSong,
  setIsPlaying,
  setQueue,
  setRepeatModeAction,
  setShuffle,
} from '../store/slices/playerSlice';
import { Song, RepeatMode } from '../types';

export const usePlayer = () => {
  const dispatch = useAppDispatch();
  const currentSong = useAppSelector(state => state.player.currentSong);
  const isPlaying = useAppSelector(state => state.player.isPlaying);
  const position = useAppSelector(state => state.player.position);
  const duration = useAppSelector(state => state.player.duration);
  const queue = useAppSelector(state => state.player.queue);
  const isShuffle = useAppSelector(state => state.player.shuffle);
  const repeatMode = useAppSelector(state => state.player.repeatMode);
  const sleepTimer = useAppSelector(state => state.player.sleepTimer);

  const playSong = async (song: Song, songList?: Song[]) => {
    const list = songList || [song];
    dispatch(setCurrentSong(song));
    dispatch(setIsPlaying(true));
    dispatch(setQueue({ songs: list, startIndex: list.findIndex(s => s.id === song.id) }));
    await audioService.playSong(song, list);
  };

  const togglePlay = async () => {
    if (isPlaying) {
      await audioService.pause();
      dispatch(setIsPlaying(false));
    } else {
      await audioService.play();
      dispatch(setIsPlaying(true));
    }
  };

  const next = async () => {
    await audioService.skipToNext();
  };

  const previous = async () => {
    await audioService.skipToPrevious();
  };

  const seek = async (seconds: number) => {
    await audioService.seekTo(seconds);
  };

  const toggleShuffle = async () => {
    const val = await audioService.toggleShuffle();
    dispatch(setShuffle(val));
  };

  const setRepeat = async (mode: RepeatMode) => {
    await audioService.setRepeatMode(mode);
    dispatch(setRepeatModeAction(mode));
  };

  return {
    currentSong,
    isPlaying,
    position,
    duration,
    queue,
    isShuffle,
    repeatMode,
    sleepTimer,
    playSong,
    togglePlay,
    next,
    previous,
    seek,
    toggleShuffle,
    setRepeat,
  };
};

export default usePlayer;

