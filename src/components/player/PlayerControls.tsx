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
      {/* Shuffle Glass Capsule */}
      <WaterButton
        onPress={onToggleShuffle}
        glossy
        haptic
        style={[
          styles.auxButton,
          {
            backgroundColor: isShuffle ? colors.primaryGlow : colors.glassBackground,
            borderTopColor: isShuffle ? colors.primary : colors.glassBorderTop,
            borderLeftColor: isShuffle ? colors.primary : colors.glassBorderTop,
            borderRightColor: isShuffle ? colors.primary : colors.glassBorderBottom,
            borderBottomColor: isShuffle ? colors.primary : colors.glassBorderBottom,
          },
        ]}
      >
        <Shuffle
          size={19}
          color={isShuffle ? colors.primary : colors.textMuted}
        />
        {isShuffle && (
          <View style={[styles.activeDot, { backgroundColor: colors.primary }]} />
        )}
      </WaterButton>

      {/* Previous 3D Liquid Glass Squircle */}
      <WaterButton
        onPress={onPrevious}
        glossy
        haptic
        style={[
          styles.mainControl,
          {
            backgroundColor: colors.glassBackground,
            borderTopColor: colors.glassBorderTop,
            borderLeftColor: colors.glassBorderTop,
            borderRightColor: colors.glassBorderBottom,
            borderBottomColor: colors.glassBorderBottom,
          },
        ]}
      >
        <SkipBack size={25} color={colors.textPrimary} />
      </WaterButton>

      {/* Main Play / Pause 3D Liquid Glass Orb */}
      <WaterButton
        onPress={onPlayPause}
        glossy
        haptic
        rippleColor="rgba(255, 255, 255, 0.52)"
        scaleTo={0.89}
        style={[
          styles.playPauseButton,
          {
            backgroundColor: colors.primary,
            borderTopColor: colors.glassSpecular,
            borderLeftColor: colors.glassSpecular,
            borderRightColor: colors.primaryDark,
            borderBottomColor: colors.primaryDark,
            shadowColor: colors.primary,
          },
        ]}
      >
        {isPlaying ? (
          <Pause size={30} color="#FFFFFF" fill="#FFFFFF" />
        ) : (
          <Play size={30} color="#FFFFFF" fill="#FFFFFF" style={styles.playIcon} />
        )}
      </WaterButton>

      {/* Next 3D Liquid Glass Squircle */}
      <WaterButton
        onPress={onNext}
        glossy
        haptic
        style={[
          styles.mainControl,
          {
            backgroundColor: colors.glassBackground,
            borderTopColor: colors.glassBorderTop,
            borderLeftColor: colors.glassBorderTop,
            borderRightColor: colors.glassBorderBottom,
            borderBottomColor: colors.glassBorderBottom,
          },
        ]}
      >
        <SkipForward size={25} color={colors.textPrimary} />
      </WaterButton>

      {/* Repeat Glass Capsule */}
      <WaterButton
        onPress={onCycleRepeat}
        glossy
        haptic
        style={[
          styles.auxButton,
          {
            backgroundColor: repeatMode !== 'off' ? colors.primaryGlow : colors.glassBackground,
            borderTopColor: repeatMode !== 'off' ? colors.primary : colors.glassBorderTop,
            borderLeftColor: repeatMode !== 'off' ? colors.primary : colors.glassBorderTop,
            borderRightColor: repeatMode !== 'off' ? colors.primary : colors.glassBorderBottom,
            borderBottomColor: repeatMode !== 'off' ? colors.primary : colors.glassBorderBottom,
          },
        ]}
      >
        {repeatMode === 'one' ? (
          <Repeat1 size={19} color={colors.primary} />
        ) : (
          <Repeat
            size={19}
            color={repeatMode === 'all' ? colors.primary : colors.textMuted}
          />
        )}
        {repeatMode !== 'off' && (
          <View style={[styles.activeDot, { backgroundColor: colors.primary }]} />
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
    paddingHorizontal: 22,
    marginVertical: 12,
    width: '100%',
  },
  auxButton: {
    width: 44,
    height: 44,
    borderRadius: 18,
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
    width: 56,
    height: 52,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  playPauseButton: {
    width: 76,
    height: 76,
    borderRadius: 38,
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
