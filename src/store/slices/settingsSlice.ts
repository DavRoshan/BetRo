import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type ThemeMode = 'system' | 'dark' | 'light';

interface SettingsState {
  minDurationMs: number;
  excludedFolders: string[];
  autoScanOnStart: boolean;
  pauseOnHeadphoneDisconnect: boolean;
  gaplessPlayback: boolean;
  theme: ThemeMode;
}

const initialState: SettingsState = {
  minDurationMs: 30000,
  excludedFolders: [
    '/whatsapp/media/whatsapp voice notes',
    '/whatsapp/media/whatsapp audio/sent',
    '/call_recordings',
    '/notifications',
    '/ringtones',
  ],
  autoScanOnStart: true,
  pauseOnHeadphoneDisconnect: true,
  gaplessPlayback: false,
  theme: 'system',
};

export const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setMinDurationMs: (state, action: PayloadAction<number>) => {
      state.minDurationMs = action.payload;
    },
    addExcludedFolder: (state, action: PayloadAction<string>) => {
      if (!state.excludedFolders.includes(action.payload)) {
        state.excludedFolders.push(action.payload);
      }
    },
    removeExcludedFolder: (state, action: PayloadAction<string>) => {
      state.excludedFolders = state.excludedFolders.filter(
        f => f !== action.payload
      );
    },
    setAutoScanOnStart: (state, action: PayloadAction<boolean>) => {
      state.autoScanOnStart = action.payload;
    },
    setPauseOnHeadphoneDisconnect: (state, action: PayloadAction<boolean>) => {
      state.pauseOnHeadphoneDisconnect = action.payload;
    },
    setGaplessPlayback: (state, action: PayloadAction<boolean>) => {
      state.gaplessPlayback = action.payload;
    },
    setThemeMode: (state, action: PayloadAction<ThemeMode>) => {
      state.theme = action.payload;
    },
    toggleThemeMode: (state) => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
    },
  },
});

export const {
  setMinDurationMs,
  addExcludedFolder,
  removeExcludedFolder,
  setAutoScanOnStart,
  setPauseOnHeadphoneDisconnect,
  setGaplessPlayback,
  setThemeMode,
  toggleThemeMode,
} = settingsSlice.actions;

export default settingsSlice.reducer;
