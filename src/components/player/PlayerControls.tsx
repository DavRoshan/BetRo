import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Repeat1,
} from 'lucide-react-native';
import { RepeatMode } from '../../types';
import { colors } from '../../theme/colors';

interface PlayerControlsProps {
  isPlaying: boolean;
  isShuffle: boolean;
  repeatMode: RepeatMode;
  onPlayPause: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onToggleShuffle: () => void;
  onCycleRepeat: () => void;
}

export const PlayerControls: React.FC<PlayerControlsProps> = ({
  isPlaying,
  isShuffle,
  repeatMode,
  onPlayPause,
  onNext,
  onPrevious,
  onToggleShuffle,
  onCycleRepeat,
}) => {
  return (
    <View style={styles.container}>
      {/* Shuffle Button */}
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onToggleShuffle}
        style={styles.auxButton}
      >
        <Shuffle
          size={22}
          color={isShuffle ? colors.secondary : colors.textMuted}
        />
        {isShuffle && <View style={styles.activeDot} />}
      </TouchableOpacity>

      {/* Previous Button */}
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onPrevious}
        style={styles.mainControl}
      >
        <SkipBack size={28} color={colors.textPrimary} />
      </TouchableOpacity>

      {/* Main Play / Pause Button */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onPlayPause}
        style={styles.playPauseButton}
      >
        {isPlaying ? (
          <Pause size={32} color="#FFFFFF" fill="#FFFFFF" />
        ) : (
          <Play size={32} color="#FFFFFF" fill="#FFFFFF" style={{ marginLeft: 3 }} />
        )}
      </TouchableOpacity>

      {/* Next Button */}
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onNext}
        style={styles.mainControl}
      >
        <SkipForward size={28} color={colors.textPrimary} />
      </TouchableOpacity>

      {/* Repeat Button */}
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onCycleRepeat}
        style={styles.auxButton}
      >
        {repeatMode === 'one' ? (
          <Repeat1 size={22} color={colors.secondary} />
        ) : (
          <Repeat
            size={22}
            color={repeatMode === 'all' ? colors.secondary : colors.textMuted}
          />
        )}
        {repeatMode !== 'off' && <View style={styles.activeDot} />}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 32,
    marginVertical: 16,
    width: '100%',
  },
  auxButton: {
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  activeDot: {
    position: 'absolute',
    bottom: 2,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.secondary,
  },
  mainControl: {
    padding: 12,
  },
  playPauseButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 8,
  },
});

export default PlayerControls;

