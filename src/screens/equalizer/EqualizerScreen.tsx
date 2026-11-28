import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
} from 'react-native';
import { useTheme } from '../../theme/useTheme';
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
import ArtworkBackground from '../../components/common/ArtworkBackground';
import WaterButton from '../../components/common/WaterButton';
import Header from '../../components/common/Header';

export const EqualizerScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const enabled = useAppSelector(state => state.equalizer.enabled);
  const presetId = useAppSelector(state => state.equalizer.presetId);
  const bands = useAppSelector(state => state.equalizer.bands);
  const bassBoost = useAppSelector(state => state.equalizer.bassBoost);
  const virtualizer = useAppSelector(state => state.equalizer.virtualizer);
  const currentSong = useAppSelector(state => state.player.currentSong);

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
    equalizerService.setBandGain(bandIndex, newGain);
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
    <ArtworkBackground artworkUri={currentSong?.artworkUri} style={styles.container}>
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
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Presets</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.presetsList}
          >
            {EQUALIZER_PRESETS.map(preset => {
              const isSelected = presetId === preset.id;
              return (
                <WaterButton
                  key={preset.id}
                  onPress={() => handleSelectPreset(preset.id)}
                  style={[
                    styles.presetPill,
                    {
                      backgroundColor: isSelected ? colors.primary : colors.glassBackground,
                      borderColor: isSelected ? colors.primary : colors.glassBorder,
                    },
                  ]}
                  disabled={!enabled}
                >
                  <Text
                    style={[
                      styles.presetText,
                      isSelected ? styles.selectedPresetText : { color: colors.textSecondary },
                    ]}
                  >
                    {preset.name}
                  </Text>
                </WaterButton>
              );
            })}
          </ScrollView>
        </View>

        {/* 5-Band Equalizer Glass Card */}
        <View
          style={[
            styles.bandsContainer,
            {
              backgroundColor: colors.glassBackground,
              borderColor: colors.glassBorder,
            },
            !enabled && styles.disabledSection,
          ]}
        >
          <View style={styles.bandsHeader}>
            <Text style={[styles.bandsHeaderTitle, { color: colors.textPrimary }]}>
              Frequency Response
            </Text>
            <Text style={[styles.dbLabel, { color: colors.textMuted }]}>-10dB to +10dB</Text>
          </View>

          <View style={styles.bandsRow}>
            {bands.map((band, idx) => {
              const heightPercent = ((band.gain + 10) / 20) * 100;
              return (
                <View key={band.index} style={styles.bandColumn}>
                  <WaterButton
                    onPress={() => handleGainAdjust(idx, 1)}
                    style={[
                      styles.stepBtn,
                      {
                        backgroundColor: colors.surfaceHighlight,
                        borderColor: colors.glassBorder,
                      },
                    ]}
                    disabled={!enabled || band.gain >= 10}
                  >
                    <Text style={[styles.stepBtnText, { color: colors.textPrimary }]}>+</Text>
                  </WaterButton>

                  <Text style={[styles.gainText, { color: colors.secondary }]}>
                    {band.gain > 0 ? `+${band.gain}` : band.gain}
                  </Text>

                  <View style={[styles.sliderTrack, { backgroundColor: colors.surfaceHighlight }]}>
                    <View
                      style={[
                        styles.sliderFill,
                        { height: `${heightPercent}%`, backgroundColor: colors.primary },
                      ]}
                    />
                  </View>

                  <WaterButton
                    onPress={() => handleGainAdjust(idx, -1)}
                    style={[
                      styles.stepBtn,
                      {
                        backgroundColor: colors.surfaceHighlight,
                        borderColor: colors.glassBorder,
                      },
                    ]}
                    disabled={!enabled || band.gain <= -10}
                  >
                    <Text style={[styles.stepBtnText, { color: colors.textPrimary }]}>-</Text>
                  </WaterButton>

                  <Text style={[styles.bandLabel, { color: colors.textMuted }]}>{band.label}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Bass Boost & 3D Virtualizer Glass Cards */}
        <View style={[styles.effectsRow, !enabled && styles.disabledSection]}>
          <View
            style={[
              styles.effectCard,
              {
                backgroundColor: colors.glassBackground,
                borderColor: colors.glassBorder,
              },
            ]}
          >
            <Text style={[styles.effectTitle, { color: colors.textPrimary }]}>Bass Boost</Text>
            <Text style={[styles.effectValue, { color: colors.secondary }]}>{bassBoost}%</Text>
            <View style={styles.adjustRow}>
              <WaterButton
                onPress={() => handleBassAdjust(-10)}
                style={[styles.adjustBtn, { backgroundColor: colors.surfaceHighlight }]}
                disabled={!enabled}
              >
                <Text style={[styles.adjustBtnText, { color: colors.textPrimary }]}>-</Text>
              </WaterButton>
              <View style={[styles.effectBarTrack, { backgroundColor: colors.surfaceHighlight }]}>
                <View
                  style={[
                    styles.effectBarFill,
                    { width: `${bassBoost}%`, backgroundColor: colors.primary },
                  ]}
                />
              </View>
              <WaterButton
                onPress={() => handleBassAdjust(10)}
                style={[styles.adjustBtn, { backgroundColor: colors.surfaceHighlight }]}
                disabled={!enabled}
              >
                <Text style={[styles.adjustBtnText, { color: colors.textPrimary }]}>+</Text>
              </WaterButton>
            </View>
          </View>

          <View
            style={[
              styles.effectCard,
              {
                backgroundColor: colors.glassBackground,
                borderColor: colors.glassBorder,
              },
            ]}
          >
            <Text style={[styles.effectTitle, { color: colors.textPrimary }]}>
              3D Virtualizer
            </Text>
            <Text style={[styles.effectValue, { color: colors.secondary }]}>{virtualizer}%</Text>
            <View style={styles.adjustRow}>
              <WaterButton
                onPress={() => handleVirtualizerAdjust(-10)}
                style={[styles.adjustBtn, { backgroundColor: colors.surfaceHighlight }]}
                disabled={!enabled}
              >
                <Text style={[styles.adjustBtnText, { color: colors.textPrimary }]}>-</Text>
              </WaterButton>
              <View style={[styles.effectBarTrack, { backgroundColor: colors.surfaceHighlight }]}>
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
              <WaterButton
                onPress={() => handleVirtualizerAdjust(10)}
                style={[styles.adjustBtn, { backgroundColor: colors.surfaceHighlight }]}
                disabled={!enabled}
              >
                <Text style={[styles.adjustBtnText, { color: colors.textPrimary }]}>+</Text>
              </WaterButton>
            </View>
          </View>
        </View>
      </ScrollView>
    </ArtworkBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
    borderWidth: 1,
  },
  presetText: {
    fontSize: 13,
    fontWeight: '600',
  },
  selectedPresetText: {
    fontWeight: '700',
    color: '#FFFFFF',
  },
  bandsHeaderTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  bandsContainer: {
    borderRadius: 24,
    marginHorizontal: 16,
    padding: 16,
    borderWidth: 1,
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
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  stepBtnText: {
    fontSize: 18,
    fontWeight: '700',
  },
  gainText: {
    fontSize: 11,
    fontWeight: '700',
    marginVertical: 4,
  },
  sliderTrack: {
    width: 8,
    flex: 1,
    borderRadius: 4,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    marginVertical: 4,
  },
  sliderFill: {
    width: '100%',
    borderRadius: 4,
  },
  bandLabel: {
    fontSize: 11,
    fontWeight: '600',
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
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
  },
  effectTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  effectValue: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 12,
  },
  adjustRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  adjustBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  adjustBtnText: {
    fontSize: 16,
    fontWeight: '700',
  },
  effectBarTrack: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    marginHorizontal: 8,
    overflow: 'hidden',
  },
  effectBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  disabledSection: {
    opacity: 0.4,
  },
});

export default EqualizerScreen;
