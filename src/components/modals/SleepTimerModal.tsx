import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableWithoutFeedback,
} from 'react-native';
import { Moon, Check, X, Clock } from 'lucide-react-native';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  setSleepTimerAction,
  cancelSleepTimerAction,
} from '../../store/slices/playerSlice';
import audioService from '../../features/audio/audioService';
import { useTheme } from '../../theme/useTheme';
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
      (remaining) => {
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
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
          <TouchableWithoutFeedback>
            <View
              style={[
                styles.container,
                {
                  backgroundColor: colors.glassStrong,
                  borderColor: colors.glassBorder,
                },
              ]}
            >
              <View style={styles.header}>
                <View style={styles.headerLeft}>
                  <Moon size={22} color={colors.secondary} />
                  <Text style={[styles.title, { color: colors.textPrimary }]}>Sleep Timer</Text>
                </View>
                <WaterButton onPress={onClose} style={styles.closeBtn}>
                  <X size={20} color={colors.textSecondary} />
                </WaterButton>
              </View>

              {sleepTimer.isActive && (
                <View style={[styles.activeBanner, { backgroundColor: colors.primaryGlow }]}>
                  <Clock size={16} color={colors.primaryLight} />
                  <Text style={[styles.activeText, { color: colors.primaryLight }]}>
                    Timer active: {Math.ceil(sleepTimer.remainingSeconds / 60)}m remaining
                  </Text>
                  <WaterButton
                    onPress={handleStopTimer}
                    style={[styles.turnOffBtn, { backgroundColor: colors.primary }]}
                  >
                    <Text style={styles.turnOffText}>Stop</Text>
                  </WaterButton>
                </View>
              )}

              {TIMER_OPTIONS.map(opt => {
                const isSelected =
                  sleepTimer.isActive &&
                  sleepTimer.durationMinutes === opt.minutes;
                return (
                  <WaterButton
                    key={opt.minutes}
                    onPress={() => handleSelectMinutes(opt.minutes)}
                    style={[
                      styles.optionItem,
                      { borderBottomColor: colors.divider },
                      isSelected && styles.selectedOptionItem,
                      isSelected && { backgroundColor: colors.secondaryGlow },
                    ]}
                  >
                    <Text
                      style={[
                        styles.optionLabel,
                        { color: isSelected ? colors.secondary : colors.textPrimary },
                        isSelected && styles.selectedLabel,
                      ]}
                    >
                      {opt.label}
                    </Text>
                    {isSelected && (
                      <Check size={18} color={colors.secondary} />
                    )}
                  </WaterButton>
                );
              })}
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  container: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 36,
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    marginLeft: 10,
  },
  closeBtn: {
    padding: 8,
    borderRadius: 16,
  },
  activeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    padding: 12,
    marginBottom: 16,
  },
  activeText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 8,
  },
  turnOffBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  turnOffText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  optionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  selectedOptionItem: {
    borderRadius: 14,
    paddingHorizontal: 10,
  },
  optionLabel: {
    fontSize: 15,
    fontWeight: '500',
  },
  selectedLabel: {
    fontWeight: '700',
  },
});

export default SleepTimerModal;
