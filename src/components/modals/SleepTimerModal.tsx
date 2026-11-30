import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Moon, Check, X, Clock } from 'lucide-react-native';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  setSleepTimerAction,
  cancelSleepTimerAction,
} from '../../store/slices/playerSlice';
import audioService from '../../features/audio/audioService';
import { useTheme } from '../../theme/useTheme';
import { radii, spacing, typography } from '../../theme/tokens';
import GlassBottomSheet from './GlassBottomSheet';
import IconGlassButton from '../common/IconGlassButton';
import PrimaryButton from '../common/PrimaryButton';
import WaterButton from '../common/WaterButton';

interface SleepTimerModalProps {
  visible: boolean;
  onClose: () => void;
}

const TIMER_OPTIONS = [
  { label: '15 Minutes', minutes: 15 },
  { label: '30 Minutes', minutes: 30 },
  { label: '45 Minutes', minutes: 45 },
  { label: '60 Minutes (1 Hour)', minutes: 60 },
  { label: '90 Minutes', minutes: 90 },
];

export const SleepTimerModal: React.FC<SleepTimerModalProps> = ({
  visible,
  onClose,
}) => {
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const sleepTimer = useAppSelector(state => state.player.sleepTimer);

  const handleSelectMinutes = (minutes: number) => {
    audioService.startSleepTimer(
      minutes,
      remaining => {
        dispatch(
          setSleepTimerAction({
            isActive: true,
            durationMinutes: minutes,
            remainingSeconds: remaining,
            endsAt: Date.now() + remaining * 1000,
          })
        );
      },
      () => {
        dispatch(cancelSleepTimerAction());
      }
    );
    onClose();
  };

  const handleStopTimer = () => {
    audioService.clearSleepTimer();
    dispatch(cancelSleepTimerAction());
    onClose();
  };

  return (
    <GlassBottomSheet visible={visible} onClose={onClose}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Moon size={22} color={colors.accent} />
          <Text style={[styles.title, { color: colors.textPrimary }]}>Sleep Timer</Text>
        </View>
        <IconGlassButton
          onPress={onClose}
          accessibilityLabel="Close sleep timer"
          icon={<X size={20} color={colors.textPrimary} />}
        />
      </View>

      {sleepTimer.isActive && (
        <View style={[styles.activeBanner, { backgroundColor: colors.accentSoft }]}>
          <Clock size={18} color={colors.accent} />
          <Text style={[styles.activeText, { color: colors.textPrimary }]}>
            {Math.ceil(sleepTimer.remainingSeconds / 60)}m remaining
          </Text>
          <PrimaryButton title="Stop" onPress={handleStopTimer} style={styles.stopBtn} />
        </View>
      )}

      {TIMER_OPTIONS.map(opt => {
        const isSelected =
          sleepTimer.isActive && sleepTimer.durationMinutes === opt.minutes;
        return (
          <WaterButton
            key={opt.minutes}
            onPress={() => handleSelectMinutes(opt.minutes)}
            style={[
              styles.optionItem,
              isSelected && { backgroundColor: colors.glassFill },
            ]}
          >
            <Text style={[styles.optionLabel, { color: colors.textPrimary }]}>
              {opt.label}
            </Text>
            {isSelected && <Check size={18} color={colors.accent} />}
          </WaterButton>
        );
      })}
    </GlassBottomSheet>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    ...typography.title,
  },
  activeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.sm + 4,
    borderRadius: radii.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  activeText: {
    ...typography.bodySemibold,
    flex: 1,
  },
  stopBtn: {
    height: 44,
    paddingHorizontal: spacing.md,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
  },
  optionLabel: {
    ...typography.headline,
  },
});

export default SleepTimerModal;
