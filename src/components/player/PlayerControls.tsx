import React from 'react';
import { View, StyleSheet } from 'react-native';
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
import { useTheme } from '../../theme/useTheme';
import WaterButton from '../common/WaterButton';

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
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      {/* Shuffle Button */}
      <WaterButton
        onPress={onToggleShuffle}
        style={[
          styles.auxButton,
          {
            backgroundColor: isShuffle ? colors.secondaryGlow : colors.glassBackground,
            borderColor: isShuffle ? colors.secondary : colors.glassBorder,
          },
        ]}
      >
        <Shuffle
          size={20}
          color={isShuffle ? colors.secondary : colors.textMuted}
        />
        {isShuffle && (
          <View style={[styles.activeDot, { backgroundColor: colors.secondary }]} />
        )}
      </WaterButton>

      {/* Previous Button */}
      <WaterButton
        onPress={onPrevious}
        style={[
          styles.mainControl,
          {
            backgroundColor: colors.glassBackground,
            borderColor: colors.glassBorder,
          },
        ]}
      >
        <SkipBack size={26} color={colors.textPrimary} />
      </WaterButton>

      {/* Main Play / Pause Water-Drop Glass Button */}
      <WaterButton
        onPress={onPlayPause}
        rippleColor="rgba(255, 255, 255, 0.5)"
        scaleTo={0.88}
        style={[
          styles.playPauseButton,
          {
            backgroundColor: colors.primary,
            borderColor: colors.glassSpecular,
            shadowColor: colors.primary,
          },
        ]}
      >
        {isPlaying ? (
          <Pause size={32} color="#FFFFFF" fill="#FFFFFF" />
        ) : (
          <Play size={32} color="#FFFFFF" fill="#FFFFFF" style={styles.playIcon} />
        )}
      </WaterButton>

      {/* Next Button */}
      <WaterButton
        onPress={onNext}
        style={[
          styles.mainControl,
          {
            backgroundColor: colors.glassBackground,
            borderColor: colors.glassBorder,
          },
        ]}
      >
        <SkipForward size={26} color={colors.textPrimary} />
      </WaterButton>

      {/* Repeat Button */}
      <WaterButton
        onPress={onCycleRepeat}
        style={[
          styles.auxButton,
          {
            backgroundColor: repeatMode !== 'off' ? colors.secondaryGlow : colors.glassBackground,
            borderColor: repeatMode !== 'off' ? colors.secondary : colors.glassBorder,
          },
        ]}
      >
        {repeatMode === 'one' ? (
          <Repeat1 size={20} color={colors.secondary} />
        ) : (
          <Repeat
            size={20}
            color={repeatMode === 'all' ? colors.secondary : colors.textMuted}
          />
        )}
        {repeatMode !== 'off' && (
          <View style={[styles.activeDot, { backgroundColor: colors.secondary }]} />
        )}
      </WaterButton>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 26,
    marginVertical: 14,
    width: '100%',
  },
  auxButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    borderWidth: 1,
  },
  activeDot: {
    position: 'absolute',
    bottom: 4,
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  mainControl: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  playPauseButton: {
    width: 74,
    height: 74,
    borderRadius: 37,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.45,
    shadowRadius: 18,
    elevation: 10,
  },
  playIcon: {
    marginLeft: 3,
  },
});

export default PlayerControls;
