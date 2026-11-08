import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  StatusBar,
} from 'react-native';
import { Sparkles, Sliders } from 'lucide-react-native';
import { colors } from '../../theme/colors';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  setEqualizerEnabled,
  setEqualizerPreset,
  setBandGainAction,
  setBassBoostAction,
  setVirtualizerAction,
} from '../../store/slices/equalizerSlice';
import equalizerService, {
  EQUALIZER_PRESETS,
} from '../../features/equalizer/equalizerService';
import Header from '../../components/common/Header';

export const EqualizerScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const enabled = useAppSelector(state => state.equalizer.enabled);
  const presetId = useAppSelector(state => state.equalizer.presetId);
  const bands = useAppSelector(state => state.equalizer.bands);
  const bassBoost = useAppSelector(state => state.equalizer.bassBoost);
  const virtualizer = useAppSelector(state => state.equalizer.virtualizer);

  const handleToggleEnabled = (val: boolean) => {
    equalizerService.setEnabled(val);
    dispatch(setEqualizerEnabled(val));
  };

  const handleSelectPreset = (id: string) => {
    const updatedBands = equalizerService.applyPreset(id);
    dispatch(setEqualizerPreset({ presetId: id, bands: updatedBands }));
  };

  const handleGainAdjust = (bandIndex: number, delta: number) => {
    const currentGain = bands[bandIndex]?.gain || 0;
    const newGain = Math.max(-10, Math.min(10, currentGain + delta));
    const updated = equalizerService.setBandGain(bandIndex, newGain);
    dispatch(setBandGainAction({ bandIndex, gain: newGain }));
  };

  const handleBassAdjust = (delta: number) => {
    const newLevel = Math.max(0, Math.min(100, bassBoost + delta));
    equalizerService.setBassBoost(newLevel);
    dispatch(setBassBoostAction(newLevel));
  };

  const handleVirtualizerAdjust = (delta: number) => {
    const newLevel = Math.max(0, Math.min(100, virtualizer + delta));
    equalizerService.setVirtualizer(newLevel);
    dispatch(setVirtualizerAction(newLevel));
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <Header
        title="Equalizer"
        subtitle="5-Band Hardware-Optimized DSP"
        showBack
        onBack={() => navigation.goBack()}
        rightAction={
          <Switch
            value={enabled}
            onValueChange={handleToggleEnabled}
            trackColor={{ false: colors.surfaceHighlight, true: colors.primary }}
            thumbColor={enabled ? '#FFFFFF' : colors.textMuted}
          />
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Presets Horizontal Selector */}
        <View style={styles.presetSection}>
          <Text style={styles.sectionTitle}>Presets</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.presetsList}
          >
            {EQUALIZER_PRESETS.map(preset => {
              const isSelected = presetId === preset.id;
              return (
                <TouchableOpacity
                  key={preset.id}
                  activeOpacity={0.7}
                  onPress={() => handleSelectPreset(preset.id)}
                  style={[
                    styles.presetPill,
                    isSelected && styles.selectedPresetPill,
                  ]}
                  disabled={!enabled}
                >
                  <Text
                    style={[
                      styles.presetText,
                      isSelected && styles.selectedPresetText,
                    ]}
                  >
                    {preset.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* 5-Band Equalizer Sliders Display */}
        <View style={[styles.bandsContainer, !enabled && styles.disabledSection]}>
          <View style={styles.bandsHeader}>
            <Text style={styles.sectionTitle}>Frequency Response</Text>
            <Text style={styles.dbLabel}>-10dB to +10dB</Text>
          </View>

          <View style={styles.bandsRow}>
            {bands.map((band, idx) => {
              const heightPercent = ((band.gain + 10) / 20) * 100;
              return (
                <View key={band.index} style={styles.bandColumn}>
                  {/* Gain up button */}
                  <TouchableOpacity
                    onPress={() => handleGainAdjust(idx, 1)}
                    style={styles.stepBtn}
                    disabled={!enabled || band.gain >= 10}
                  >
                    <Text style={styles.stepBtnText}>+</Text>
                  </TouchableOpacity>

                  <Text style={styles.gainText}>
                    {band.gain > 0 ? `+${band.gain}` : band.gain}
                  </Text>

                  {/* Vertical bar visualizer */}
                  <View style={styles.sliderTrack}>
                    <View
                      style={[
                        styles.sliderFill,
                        { height: `${heightPercent}%` },
                      ]}
                    />
                  </View>

                  {/* Gain down button */}
                  <TouchableOpacity
                    onPress={() => handleGainAdjust(idx, -1)}
                    style={styles.stepBtn}
                    disabled={!enabled || band.gain <= -10}
                  >
                    <Text style={styles.stepBtnText}>-</Text>
                  </TouchableOpacity>

                  <Text style={styles.bandLabel}>{band.label}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Bass Boost & 3D Virtualizer Knobs */}
        <View style={[styles.effectsRow, !enabled && styles.disabledSection]}>
          {/* Bass Boost Card */}
          <View style={styles.effectCard}>
            <Text style={styles.effectTitle}>Bass Boost</Text>
            <Text style={styles.effectValue}>{bassBoost}%</Text>
            <View style={styles.adjustRow}>
              <TouchableOpacity
                onPress={() => handleBassAdjust(-10)}
                style={styles.adjustBtn}
                disabled={!enabled}
              >
                <Text style={styles.adjustBtnText}>-</Text>
              </TouchableOpacity>
              <View style={styles.effectBarTrack}>
                <View
                  style={[styles.effectBarFill, { width: `${bassBoost}%` }]}
                />
              </View>
              <TouchableOpacity
                onPress={() => handleBassAdjust(10)}
                style={styles.adjustBtn}
                disabled={!enabled}
              >
                <Text style={styles.adjustBtnText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Virtualizer Card */}
          <View style={styles.effectCard}>
            <Text style={styles.effectTitle}>3D Virtualizer</Text>
            <Text style={styles.effectValue}>{virtualizer}%</Text>
            <View style={styles.adjustRow}>
              <TouchableOpacity
                onPress={() => handleVirtualizerAdjust(-10)}
                style={styles.adjustBtn}
                disabled={!enabled}
              >
                <Text style={styles.adjustBtnText}>-</Text>
              </TouchableOpacity>
              <View style={styles.effectBarTrack}>
                <View
                  style={[
                    styles.effectBarFill,
                    {
                      width: `${virtualizer}%`,
                      backgroundColor: colors.secondary,
                    },
                  ]}
                />
              </View>
              <TouchableOpacity
                onPress={() => handleVirtualizerAdjust(10)}
                style={styles.adjustBtn}
                disabled={!enabled}
              >
                <Text style={styles.adjustBtnText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  presetSection: {
    paddingVertical: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  presetsList: {
    paddingHorizontal: 16,
    gap: 8,
  },
  presetPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  selectedPresetPill: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  presetText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  selectedPresetText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  bandsContainer: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: 20,
    marginHorizontal: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 10,
  },
  bandsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  dbLabel: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '500',
  },
  bandsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 240,
  },
  bandColumn: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
    justifyContent: 'space-between',
  },
  stepBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  stepBtnText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  gainText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.secondary,
    marginVertical: 4,
  },
  sliderTrack: {
    width: 8,
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 4,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    marginVertical: 4,
  },
  sliderFill: {
    width: '100%',
    backgroundColor: colors.primary,
    borderRadius: 4,
  },
  bandLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textMuted,
    marginTop: 6,
  },
  effectsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginTop: 16,
  },
  effectCard: {
    flex: 1,
    backgroundColor: colors.surfaceElevated,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  effectTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  effectValue: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.secondary,
    marginBottom: 12,
  },
  adjustRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  adjustBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  adjustBtnText: {
    fontSize: 16,
    color: colors.textPrimary,
    fontWeight: '700',
  },
  effectBarTrack: {
    flex: 1,
    height: 6,
    backgroundColor: colors.surface,
    borderRadius: 3,
    marginHorizontal: 8,
    overflow: 'hidden',
  },
  effectBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 3,
  },
  disabledSection: {
    opacity: 0.4,
  },
});

export default EqualizerScreen;

