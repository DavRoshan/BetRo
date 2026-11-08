import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { EqualizerBand } from '../../types';
import { DEFAULT_BANDS } from '../../features/equalizer/equalizerService';

interface EqualizerState {
  enabled: boolean;
  presetId: string;
  bands: EqualizerBand[];
  bassBoost: number;
  virtualizer: number;
}

const initialState: EqualizerState = {
  enabled: true,
  presetId: 'flat',
  bands: DEFAULT_BANDS,
  bassBoost: 0,
  virtualizer: 0,
};

export const equalizerSlice = createSlice({
  name: 'equalizer',
  initialState,
  reducers: {
    setEqualizerEnabled: (state, action: PayloadAction<boolean>) => {
      state.enabled = action.payload;
    },
    setEqualizerPreset: (
      state,
      action: PayloadAction<{ presetId: string; bands: EqualizerBand[] }>
    ) => {
      state.presetId = action.payload.presetId;
      state.bands = action.payload.bands;
    },
    setBandGainAction: (
      state,
      action: PayloadAction<{ bandIndex: number; gain: number }>
    ) => {
      state.presetId = 'custom';
      state.bands = state.bands.map(b =>
        b.index === action.payload.bandIndex ? { ...b, gain: action.payload.gain } : b
      );
    },
    setBassBoostAction: (state, action: PayloadAction<number>) => {
      state.bassBoost = action.payload;
    },
    setVirtualizerAction: (state, action: PayloadAction<number>) => {
      state.virtualizer = action.payload;
    },
  },
});

export const {
  setEqualizerEnabled,
  setEqualizerPreset,
  setBandGainAction,
  setBassBoostAction,
  setVirtualizerAction,
} = equalizerSlice.actions;

export default equalizerSlice.reducer;

