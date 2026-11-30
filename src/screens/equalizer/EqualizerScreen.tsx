import React from 'react';
import { View, Text, StyleSheet, ScrollView, Switch } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/useTheme';
import { glassTokens, radii, spacing, typography } from '../../theme/tokens';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  setEqualizerEnabled,
  setEqualizerPreset,
  setBandGainAction,
  setBassBoostAction,
  setVirtualizerAction,
} from '../../store/slices/equalizerSlice';
import equalizerService, { EQUALIZER_PRESETS } from '../../features/equalizer/equalizerService';
import ArtworkBackground from '../../components/common/ArtworkBackground';
import Header from '../../components/common/Header';
import GlassCard from '../../components/common/GlassCard';
import WaterButton from '../../components/common/WaterButton';

export const EqualizerScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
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
      <View style={{ paddingTop: insets.top }}>
        <Header
          title="Equalizer"
          subtitle="5-Band DSP"
          showBack
          onBack={() => navigation.goBack()}
          rightAction={
            <Switch
              value={enabled}
              onValueChange={handleToggleEnabled}
              trackColor={{ false: colors.glassFillStrong, true: colors.accent }}
              thumbColor={colors.textPrimary}
            />
          }
        />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + spacing.floatingBottomClearance },
        ]}
      >
        <View style={styles.section}>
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
                  disabled={!enabled}
                  style={[
                    styles.presetPill,
                    {
                      backgroundColor: isSelected ? colors.accent : colors.glassFill,
                      borderColor: isSelected ? colors.accent : colors.glassBorderDim,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.presetText,
                      { color: isSelected ? colors.textPrimary : colors.textSecondary },
                    ]}
                  >
                    {preset.name}
                  </Text>
                </WaterButton>
              );
            })}
          </ScrollView>
        </View>

        <GlassCard style={!enabled ? styles.disabledSection : undefined}>
          <View style={styles.bandsHeader}>
            <Text style={[styles.bandsTitle, { color: colors.textPrimary }]}>
              Frequency Response
            </Text>
            <Text style={[styles.dbLabel, { color: colors.textSecondary }]}>
              -10dB to +10dB
            </Text>
          </View>

          <View style={styles.bandsRow}>
            {bands.map((band, idx) => {
              const heightPercent = ((band.gain + 10) / 20) * 100;
              return (
                <View key={band.index} style={styles.bandColumn}>
                  <WaterButton
                    onPress={() => handleGainAdjust(idx, 1)}
                    style={[styles.stepBtn, { backgroundColor: colors.glassFillStrong }]}
                    disabled={!enabled || band.gain >= 10}
                  >
                    <Text style={[styles.stepBtnText, { color: colors.textPrimary }]}>+</Text>
                  </WaterButton>

                  <Text style={[styles.gainText, { color: colors.accent }]}>
                    {band.gain > 0 ? `+${band.gain}` : band.gain}
                  </Text>

                  <View style={[styles.sliderTrack, { backgroundColor: colors.glassFillStrong }]}>
                    <View
                      style={[
                        styles.sliderFill,
                        { height: `${heightPercent}%`, backgroundColor: colors.accent },
                      ]}
                    />
                  </View>

                  <WaterButton
                    onPress={() => handleGainAdjust(idx, -1)}
                    style={[styles.stepBtn, { backgroundColor: colors.glassFillStrong }]}
                    disabled={!enabled || band.gain <= -10}
                  >
                    <Text style={[styles.stepBtnText, { color: colors.textPrimary }]}>-</Text>
                  </WaterButton>

                  <Text style={[styles.bandLabel, { color: colors.textSecondary }]}>
                    {band.label}
                  </Text>
                </View>
              );
            })}
          </View>
        </GlassCard>

        <View style={[styles.effectsRow, !enabled && styles.disabledSection]}>
          <GlassCard style={styles.effectCard}>
            <Text style={[styles.effectTitle, { color: colors.textPrimary }]}>Bass Boost</Text>
            <Text style={[styles.effectValue, { color: colors.accent }]}>{bassBoost}%</Text>
            <View style={styles.adjustRow}>
              <WaterButton
                onPress={() => handleBassAdjust(-10)}
                style={[styles.stepBtn, { backgroundColor: colors.glassFillStrong }]}
                disabled={!enabled}
              >
                <Text style={[styles.stepBtnText, { color: colors.textPrimary }]}>-</Text>
              </WaterButton>
              <View style={[styles.effectBarTrack, { backgroundColor: colors.glassFillStrong }]}>
                <View
                  style={[
                    styles.effectBarFill,
                    { width: `${bassBoost}%`, backgroundColor: colors.accent },
                  ]}
                />
              </View>
              <WaterButton
                onPress={() => handleBassAdjust(10)}
                style={[styles.stepBtn, { backgroundColor: colors.glassFillStrong }]}
                disabled={!enabled}
              >
                <Text style={[styles.stepBtnText, { color: colors.textPrimary }]}>+</Text>
              </WaterButton>
            </View>
          </GlassCard>

          <GlassCard style={styles.effectCard}>
            <Text style={[styles.effectTitle, { color: colors.textPrimary }]}>Virtualizer</Text>
            <Text style={[styles.effectValue, { color: colors.accent }]}>{virtualizer}%</Text>
            <View style={styles.adjustRow}>
              <WaterButton
                onPress={() => handleVirtualizerAdjust(-10)}
                style={[styles.stepBtn, { backgroundColor: colors.glassFillStrong }]}
                disabled={!enabled}
              >
                <Text style={[styles.stepBtnText, { color: colors.textPrimary }]}>-</Text>
              </WaterButton>
              <View style={[styles.effectBarTrack, { backgroundColor: colors.glassFillStrong }]}>
                <View
                  style={[
                    styles.effectBarFill,
                    { width: `${virtualizer}%`, backgroundColor: colors.accent },
                  ]}
                />
              </View>
              <WaterButton
                onPress={() => handleVirtualizerAdjust(10)}
                style={[styles.stepBtn, { backgroundColor: colors.glassFillStrong }]}
                disabled={!enabled}
              >
                <Text style={[styles.stepBtnText, { color: colors.textPrimary }]}>+</Text>
              </WaterButton>
            </View>
          </GlassCard>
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
    paddingHorizontal: spacing.screenPadding,
    gap: spacing.sectionGap,
  },
  section: {
    gap: spacing.sm,
  },
  sectionTitle: {
    ...typography.title,
  },
  presetsList: {
    gap: spacing.sm,
  },
  presetPill: {
    paddingHorizontal: spacing.md,
    height: 44,
    borderRadius: radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetText: {
    ...typography.bodySemibold,
  },
  disabledSection: {
    opacity: glassTokens.disabledOpacity,
  },
  bandsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  bandsTitle: {
    ...typography.headline,
  },
  dbLabel: {
    ...typography.caption,
  },
  bandsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  bandColumn: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  stepBtn: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnText: {
    ...typography.headline,
  },
  gainText: {
    ...typography.caption,
    fontWeight: '600',
  },
  sliderTrack: {
    width: 8,
    height: 120,
    borderRadius: radii.pill,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  sliderFill: {
    width: '100%',
    borderRadius: radii.pill,
  },
  bandLabel: {
    ...typography.caption,
  },
  effectsRow: {
    gap: spacing.cardGap,
  },
  effectCard: {
    gap: spacing.sm,
  },
  effectTitle: {
    ...typography.headline,
  },
  effectValue: {
    ...typography.bodySemibold,
  },
  adjustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.cardGap,
  },
  effectBarTrack: {
    flex: 1,
    height: 6,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  effectBarFill: {
    height: '100%',
    borderRadius: radii.pill,
  },
});

export default EqualizerScreen;
