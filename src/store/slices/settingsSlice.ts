import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type ThemeMode = 'system' | 'dark' | 'light';
export type ButtonStyleMode = 'filled' | 'glass' | 'gradient';
export type NavBarColorMode = 'glass' | 'accent' | 'solid';
export type NavBarStyleMode = 'capsule' | 'bar';
export type MiniPlayerStyleMode = 'capsule' | 'compact';
export type BackgroundStyleMode = 'faded' | 'blurred' | 'gradient' | 'solid';
export type FadeDirectionMode = 'bottom' | 'edges' | 'fullscreen';
export type RoundnessMode = 'compact' | 'normal' | 'round';
export type FontSizeMode = 'small' | 'normal' | 'large';
export type ProgressBarStyleMode = 'water' | 'classic' | 'thin';
export type RippleIntensityMode = 'subtle' | 'normal' | 'strong';
export type AnimationLevelMode = 'full' | 'reduced' | 'off';
export type NowPlayingStyleMode = 'classic' | 'fullArtFade' | 'vinylDisc';

export interface AppearanceSettings {
  nowPlayingStyle: NowPlayingStyleMode;
  accentColor: string;
  dynamicAccentEnabled: boolean;
  buttonStyle: ButtonStyleMode;
  navBarColorMode: NavBarColorMode;
  navBarStyle: NavBarStyleMode;
  navBarShowLabels: boolean;
  miniPlayerStyle: MiniPlayerStyleMode;
  backgroundStyle: BackgroundStyleMode;
  fadeStrength: number; // 0.2 - 0.95
  blurAmount: number; // 12 - 80
  fadeDirection: FadeDirectionMode;
  artworkRadius: number; // 0 - 32
  glassIntensity: number; // 0.4 - 1.4
  reduceTransparency: boolean;
  roundness: RoundnessMode;
  fontSize: FontSizeMode;
  progressBarStyle: ProgressBarStyleMode;
  waterRippleEnabled: boolean;
  waterRippleIntensity: RippleIntensityMode;
  animations: AnimationLevelMode;
  hapticsEnabled: boolean;
}

export const DEFAULT_APPEARANCE: AppearanceSettings = {
  nowPlayingStyle: 'classic',
  accentColor: '#C8FA1E',
  dynamicAccentEnabled: false,
  buttonStyle: 'filled',
  navBarColorMode: 'glass',
  navBarStyle: 'capsule',
  navBarShowLabels: true,
  miniPlayerStyle: 'capsule',
  backgroundStyle: 'faded',
  fadeStrength: 0.68,
  blurAmount: 60,
  fadeDirection: 'bottom',
  artworkRadius: 20,
  glassIntensity: 1,
  reduceTransparency: false,
  roundness: 'normal',
  fontSize: 'normal',
  progressBarStyle: 'water',
  waterRippleEnabled: true,
  waterRippleIntensity: 'normal',
  animations: 'full',
  hapticsEnabled: true,
};

interface SettingsState {
  minDurationMs: number;
  excludedFolders: string[];
  autoScanOnStart: boolean;
  pauseOnHeadphoneDisconnect: boolean;
  gaplessPlayback: boolean;
  theme: ThemeMode;
  appearance: AppearanceSettings;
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
  appearance: DEFAULT_APPEARANCE,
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
    toggleThemeMode: state => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
    },
    updateAppearance: (
      state,
      action: PayloadAction<Partial<AppearanceSettings>>
    ) => {
      state.appearance = { ...state.appearance, ...action.payload };
    },
    resetAppearance: state => {
      state.appearance = DEFAULT_APPEARANCE;
      state.theme = 'system';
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
  updateAppearance,
  resetAppearance,
} = settingsSlice.actions;

export default settingsSlice.reducer;
