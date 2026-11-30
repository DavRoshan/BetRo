import React, { useEffect, useRef } from 'react';
import { Animated, View, StyleSheet } from 'react-native';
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
import { glassTokens, radii, shadows, spacing } from '../../theme/tokens';
import WaterButton from '../common/WaterButton';
import IconGlassButton from '../common/IconGlassButton';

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

/**
 * Spec Section 5.5 #6: shuffle, previous, 72px glass circle play/pause with morph animation,
 * next, repeat.
 */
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
  const { colors, reduceMotion, reduceTransparency } = useTheme();
  const morphAnim = useRef(new Animated.Value(isPlaying ? 1 : 0)).current;

  useEffect(() => {
    if (reduceMotion) {
      morphAnim.setValue(isPlaying ? 1 : 0);
      return;
    }
    Animated.spring(morphAnim, {
      toValue: isPlaying ? 1 : 0,
      useNativeDriver: true,
      tension: glassTokens.springTension,
      friction: glassTokens.springFriction,
    }).start();
  }, [isPlaying, reduceMotion, morphAnim]);

  const playScale = morphAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.5],
  });
  const playOpacity = morphAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 0, 0],
  });
  const pauseScale = morphAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.5, 1],
  });
  const pauseOpacity = morphAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0, 1],
  });

  return (
    <View style={styles.container}>
      <IconGlassButton
        onPress={onToggleShuffle}
        active={isShuffle}
        accessibilityLabel="Toggle shuffle"
        icon={
          <Shuffle
            size={20}
            color={isShuffle ? colors.accent : colors.textSecondary}
          />
        }
      />

      <WaterButton
        onPress={onPrevious}
        haptic
        accessibilityLabel="Previous track"
        style={styles.bareControl}
      >
        <SkipBack size={32} color={colors.textPrimary} fill={colors.textPrimary} />
      </WaterButton>

      <WaterButton
        onPress={onPlayPause}
        glossy={!reduceTransparency}
        haptic
        rippleColor={colors.waterRipple}
        accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
        style={[
          styles.playPauseButton,
          shadows.glass,
          {
            backgroundColor: reduceTransparency
              ? colors.backgroundElevated
              : colors.glassFillStrong,
            borderTopColor: colors.glassBorderLight,
            borderLeftColor: colors.glassBorderLight,
            borderRightColor: colors.glassBorderDim,
            borderBottomColor: colors.glassBorderDim,
          },
        ]}
      >
        <View style={styles.morphWrap}>
          <Animated.View
            style={[
              styles.morphLayer,
              { opacity: playOpacity, transform: [{ scale: playScale }] },
            ]}
          >
            <Play
              size={30}
              color={colors.textPrimary}
              fill={colors.textPrimary}
              style={styles.playIcon}
            />
          </Animated.View>
          <Animated.View
            style={[
              styles.morphLayer,
              { opacity: pauseOpacity, transform: [{ scale: pauseScale }] },
            ]}
          >
            <Pause size={30} color={colors.textPrimary} fill={colors.textPrimary} />
          </Animated.View>
        </View>
      </WaterButton>

      <WaterButton
        onPress={onNext}
        haptic
        accessibilityLabel="Next track"
        style={styles.bareControl}
      >
        <SkipForward size={32} color={colors.textPrimary} fill={colors.textPrimary} />
      </WaterButton>

      <IconGlassButton
        onPress={onCycleRepeat}
        active={repeatMode !== 'off'}
        accessibilityLabel="Cycle repeat mode"
        icon={
          repeatMode === 'one' ? (
            <Repeat1 size={20} color={colors.accent} />
          ) : (
            <Repeat
              size={20}
              color={repeatMode === 'all' ? colors.accent : colors.textSecondary}
            />
          )
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screenPadding,
    paddingVertical: spacing.sm,
  },
  bareControl: {
    width: 48,
    height: 48,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playPauseButton: {
    width: 72,
    height: 72,
    borderRadius: radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  morphWrap: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  morphLayer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIcon: {
    marginLeft: 3,
  },
});

export default PlayerControls;
