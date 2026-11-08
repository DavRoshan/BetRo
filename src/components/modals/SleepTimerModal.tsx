import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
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
import { colors } from '../../theme/colors';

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
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.container}>
              <View style={styles.header}>
                <View style={styles.headerLeft}>
                  <Moon size={22} color={colors.secondary} />
                  <Text style={styles.title}>Sleep Timer</Text>
                </View>
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                  <X size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              {sleepTimer.isActive && (
                <View style={styles.activeBanner}>
                  <Clock size={16} color={colors.primaryLight} />
                  <Text style={styles.activeText}>
                    Timer active: {Math.ceil(sleepTimer.remainingSeconds / 60)}m remaining
                  </Text>
                  <TouchableOpacity
                    onPress={handleStopTimer}
                    style={styles.turnOffBtn}
                  >
                    <Text style={styles.turnOffText}>Stop</Text>
                  </TouchableOpacity>
                </View>
              )}

              {TIMER_OPTIONS.map(opt => {
                const isSelected =
                  sleepTimer.isActive &&
                  sleepTimer.durationMinutes === opt.minutes;
                return (
                  <TouchableOpacity
                    key={opt.minutes}
                    activeOpacity={0.7}
                    onPress={() => handleSelectMinutes(opt.minutes)}
                    style={[
                      styles.optionItem,
                      isSelected && styles.selectedOption,
                    ]}
                  >
                    <Text
                      style={[
                        styles.optionLabel,
                        isSelected && styles.selectedLabel,
                      ]}
                    >
                      {opt.label}
                    </Text>
                    {isSelected && (
                      <Check size={18} color={colors.secondary} />
                    )}
                  </TouchableOpacity>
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
    backgroundColor: 'rgba(10, 10, 15, 0.75)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: colors.surfaceElevated,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 36,
    borderWidth: 1,
    borderColor: colors.border,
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
    color: colors.textPrimary,
    marginLeft: 10,
  },
  closeBtn: {
    padding: 6,
  },
  activeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(139, 92, 246, 0.15)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  activeText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: colors.primaryLight,
    marginLeft: 8,
  },
  turnOffBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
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
    borderBottomColor: colors.divider,
  },
  selectedOption: {
    backgroundColor: 'rgba(56, 189, 248, 0.08)',
    borderRadius: 10,
    paddingHorizontal: 8,
  },
  optionLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  selectedLabel: {
    color: colors.secondary,
    fontWeight: '700',
  },
});

export default SleepTimerModal;

