import { EqualizerBand, EqualizerPreset } from '../../types';

export const DEFAULT_BANDS: EqualizerBand[] = [
  { index: 0, frequency: 60, label: '60 Hz', gain: 0 },
  { index: 1, frequency: 230, label: '230 Hz', gain: 0 },
  { index: 2, frequency: 910, label: '910 Hz', gain: 0 },
  { index: 3, frequency: 3600, label: '3.6 kHz', gain: 0 },
  { index: 4, frequency: 14000, label: '14 kHz', gain: 0 },
];

export const EQUALIZER_PRESETS: EqualizerPreset[] = [
  { id: 'flat', name: 'Flat', gains: [0, 0, 0, 0, 0] },
  { id: 'bass_boost', name: 'Bass Boost', gains: [7, 5, 1, 0, -1] },
  { id: 'rock', name: 'Rock', gains: [5, 3, -1, 3, 6] },
  { id: 'pop', name: 'Pop', gains: [-1, 2, 5, 3, 1] },
  { id: 'electronic', name: 'Electronic', gains: [6, 4, 0, 3, 5] },
  { id: 'hip_hop', name: 'Hip-Hop', gains: [7, 5, 1, 2, 3] },
  { id: 'jazz', name: 'Jazz', gains: [3, 2, 0, 2, 4] },
  { id: 'acoustic', name: 'Acoustic / Vocal', gains: [1, 2, 4, 4, 3] },
  { id: 'treble_boost', name: 'Treble Boost', gains: [-3, -1, 1, 5, 8] },
];

class EqualizerService {
  private isEnabled = true;
  private currentPresetId = 'flat';
  private bands: EqualizerBand[] = [...DEFAULT_BANDS];
  private bassBoost = 0; // 0 - 100
  private virtualizer = 0; // 0 - 100

  public setEnabled(enabled: boolean): void {
    this.isEnabled = enabled;
  }

  public getIsEnabled(): boolean {
    return this.isEnabled;
  }

  public applyPreset(presetId: string): EqualizerBand[] {
    const preset = EQUALIZER_PRESETS.find(p => p.id === presetId);
    if (!preset) {return this.bands;}

    this.currentPresetId = presetId;
    this.bands = this.bands.map((band, idx) => ({
      ...band,
      gain: preset.gains[idx] ?? 0,
    }));

    return this.bands;
  }

  public setBandGain(bandIndex: number, gain: number): EqualizerBand[] {
    this.currentPresetId = 'custom';
    this.bands = this.bands.map(b => (b.index === bandIndex ? { ...b, gain } : b));
    return this.bands;
  }

  public setBassBoost(level: number): void {
    this.bassBoost = Math.max(0, Math.min(100, level));
  }

  public setVirtualizer(level: number): void {
    this.virtualizer = Math.max(0, Math.min(100, level));
  }

  public getState() {
    return {
      enabled: this.isEnabled,
      presetId: this.currentPresetId,
      bands: this.bands,
      bassBoost: this.bassBoost,
      virtualizer: this.virtualizer,
    };
  }
}

export const equalizerService = new EqualizerService();
export default equalizerService;

