import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Song, RepeatMode, SleepTimerState } from '../../types';

interface PlayerState {
  currentSong: Song | null;
  isPlaying: boolean;
  position: number;
  duration: number;
  queue: Song[];
  queueIndex: number;
  shuffle: boolean;
  repeatMode: RepeatMode;
  sleepTimer: SleepTimerState;
}

const initialState: PlayerState = {
  currentSong: null,
  isPlaying: false,
  position: 0,
  duration: 0,
  queue: [],
  queueIndex: 0,
  shuffle: false,
  repeatMode: 'off',
  sleepTimer: {
    isActive: false,
    durationMinutes: 0,
    endsAt: null,
    remainingSeconds: 0,
    stopAtEndOfTrack: false,
  },
};

export const playerSlice = createSlice({
  name: 'player',
  initialState,
  reducers: {
    setCurrentSong: (state, action: PayloadAction<Song | null>) => {
      state.currentSong = action.payload;
      if (action.payload) {
        state.duration = action.payload.duration;
      }
    },
    setIsPlaying: (state, action: PayloadAction<boolean>) => {
      state.isPlaying = action.payload;
    },
    setProgress: (
      state,
      action: PayloadAction<{ position: number; duration: number }>
    ) => {
      state.position = action.payload.position;
      state.duration = action.payload.duration || state.duration;
    },
    setQueue: (state, action: PayloadAction<{ songs: Song[]; startIndex?: number }>) => {
      state.queue = action.payload.songs;
      state.queueIndex = action.payload.startIndex ?? 0;
      if (state.queue[state.queueIndex]) {
        state.currentSong = state.queue[state.queueIndex];
        state.duration = state.currentSong.duration;
      }
    },
    addToQueueAction: (state, action: PayloadAction<Song>) => {
      state.queue.push(action.payload);
    },
    playNextAction: (state, action: PayloadAction<Song>) => {
      state.queue.splice(state.queueIndex + 1, 0, action.payload);
    },
    removeFromQueueAction: (state, action: PayloadAction<number>) => {
      state.queue.splice(action.payload, 1);
      if (action.payload < state.queueIndex) {
        state.queueIndex -= 1;
      }
    },
    moveInQueueAction: (
      state,
      action: PayloadAction<{ fromIndex: number; toIndex: number }>
    ) => {
      const { fromIndex, toIndex } = action.payload;
      if (
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= state.queue.length ||
        toIndex >= state.queue.length
      ) {
        return;
      }
      const [moved] = state.queue.splice(fromIndex, 1);
      state.queue.splice(toIndex, 0, moved);
      if (state.queueIndex === fromIndex) {
        state.queueIndex = toIndex;
      } else if (fromIndex < state.queueIndex && toIndex >= state.queueIndex) {
        state.queueIndex -= 1;
      } else if (fromIndex > state.queueIndex && toIndex <= state.queueIndex) {
        state.queueIndex += 1;
      }
    },
    clearQueueAction: (state) => {
      state.queue = state.currentSong ? [state.currentSong] : [];
      state.queueIndex = 0;
    },
    setShuffle: (state, action: PayloadAction<boolean>) => {
      state.shuffle = action.payload;
    },
    setRepeatModeAction: (state, action: PayloadAction<RepeatMode>) => {
      state.repeatMode = action.payload;
    },
    setSleepTimerAction: (state, action: PayloadAction<Partial<SleepTimerState>>) => {
      state.sleepTimer = { ...state.sleepTimer, ...action.payload };
    },
    cancelSleepTimerAction: (state) => {
      state.sleepTimer = {
        isActive: false,
        durationMinutes: 0,
        endsAt: null,
        remainingSeconds: 0,
        stopAtEndOfTrack: false,
      };
    },
  },
});

export const {
  setCurrentSong,
  setIsPlaying,
  setProgress,
  setQueue,
  addToQueueAction,
  playNextAction,
  removeFromQueueAction,
  moveInQueueAction,
  clearQueueAction,
  setShuffle,
  setRepeatModeAction,
  setSleepTimerAction,
  cancelSleepTimerAction,
} = playerSlice.actions;

export default playerSlice.reducer;

