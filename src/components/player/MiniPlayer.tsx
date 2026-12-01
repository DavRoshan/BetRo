import React, { useRef } from 'react';
import { View, Text, StyleSheet, Image, PanResponder } from 'react-native';
import { Play, Pause, SkipForward, Music } from 'lucide-react-native';
import { useAppDispatch, useAppSelector } from '../../store';
import { setIsPlaying } from '../../store/slices/playerSlice';
import audioService from '../../features/audio/audioService';
import { useTheme } from '../../theme/useTheme';
import { radii, shadows, spacing, typography } from '../../theme/tokens';
import WaterButton from '../common/WaterButton';

interface MiniPlayerProps {
  onPress: () => void;
}

/**
 * Spec Section 3: Second floating capsule directly above nav bar (8px gap),
 * height 60, 44px artwork (radius 10), 1-line title/artist, play/pause & next,
 * thin progress line along the bottom edge in accent, tap or swipe up to expand.
 */
export const MiniPlayer: React.FC<MiniPlayerProps> = ({ onPress }) => {
  const dispatch = useAppDispatch();
  const { colors, reduceTransparency, appearance } = useTheme();
  const currentSong = useAppSelector(state => state.player.currentSong);
  const isPlaying = useAppSelector(state => state.player.isPlaying);
  const position = useAppSelector(state => state.player.position);
  const duration = useAppSelector(state => state.player.duration) || 1;
  const busyRef = useRef(false);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) =>
        gesture.dy < -12 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dy < -24) {
          onPress();
        }
      },
    })
  ).current;

  if (!currentSong) {
    return null;
  }

  const progressPercent = Math.min(100, Math.max(0, (position / duration) * 100));

  const handleTogglePlay = async () => {
    if (busyRef.current) {
      return;
    }
    busyRef.current = true;
    try {
      if (isPlaying) {
        await audioService.pause();
        dispatch(setIsPlaying(false));
      } else {
        await audioService.play();
        dispatch(setIsPlaying(true));
      }
    } finally {
      busyRef.current = false;
    }
  };

  const handleSkipNext = async () => {
    if (busyRef.current) {
      return;
    }
    busyRef.current = true;
    try {
      await audioService.skipToNext();
    } finally {
      busyRef.current = false;
    }
  };

  return (
    <View style={styles.host} {...panResponder.panHandlers}>
      <WaterButton
        onPress={onPress}
        accessibilityLabel={`Now playing ${currentSong.title} by ${currentSong.artist}`}
        style={[
          styles.container,
          appearance.miniPlayerStyle === 'compact' && styles.compactContainer,
          shadows.glass,
          {
            backgroundColor: reduceTransparency
              ? colors.backgroundElevated
              : colors.glassDock,
            borderTopColor: colors.glassBorderLight,
            borderLeftColor: colors.glassBorderLight,
            borderRightColor: colors.glassBorderDim,
            borderBottomColor: colors.glassBorderDim,
          },
        ]}
      >
        <View style={styles.content}>
          <View
            style={[
              styles.artworkContainer,
              {
                backgroundColor: colors.glassFill,
                borderColor: colors.glassBorderDim,
              },
            ]}
          >
            {currentSong.artworkUri ? (
              <Image source={{ uri: currentSong.artworkUri }} style={styles.artwork} />
            ) : (
              <View style={styles.placeholderArtwork}>
                <Music size={18} color={colors.textSecondary} />
              </View>
            )}
          </View>

          <View style={styles.trackInfo}>
            <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
              {currentSong.title}
            </Text>
            <Text style={[styles.artist, { color: colors.textSecondary }]} numberOfLines={1}>
              {currentSong.artist}
            </Text>
          </View>

          <View style={styles.actions}>
            <WaterButton
              onPress={handleTogglePlay}
              haptic
              accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
              style={[
                styles.playCircleAction,
                { backgroundColor: colors.accent },
              ]}
            >
              {isPlaying ? (
                <Pause size={18} color={colors.onAccent} fill={colors.onAccent} />
              ) : (
                <Play size={18} color={colors.onAccent} fill={colors.onAccent} />
              )}
            </WaterButton>

            <WaterButton
              onPress={handleSkipNext}
              haptic
              accessibilityLabel="Next track"
              style={styles.iconAction}
            >
              <SkipForward size={20} color={colors.textPrimary} />
            </WaterButton>
          </View>
        </View>

        <View
          style={[
            styles.progressTrack,
            { backgroundColor: colors.playerProgressTrack },
          ]}
        >
          <View
            style={[
              styles.progressFill,
              {
                width: `${progressPercent}%`,
                backgroundColor: colors.accent,
              },
            ]}
          />
        </View>
      </WaterButton>
    </View>
  );
};

const styles = StyleSheet.create({
  host: {
    width: '100%',
    maxWidth: spacing.navBarMaxWidth,
  },
  container: {
    width: '100%',
    height: spacing.miniPlayerHeight,
    borderRadius: radii.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.sm + 4,
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  compactContainer: {
    borderRadius: radii.md,
    height: 56,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  artworkContainer: {
    width: 44,
    height: 44,
    borderRadius: radii.miniArtwork,
    overflow: 'hidden',
    marginRight: spacing.cardGap,
    borderWidth: 1,
  },
  artwork: {
    width: '100%',
    height: '100%',
  },
  placeholderArtwork: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  trackInfo: {
    flex: 1,
    marginRight: spacing.sm,
  },
  title: {
    ...typography.bodySemibold,
  },
  artist: {
    ...typography.caption,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconAction: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
  },
  playCircleAction: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
  },
  progressTrack: {
    position: 'absolute',
    bottom: 0,
    left: spacing.lg,
    right: spacing.lg,
    height: 2.5,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
});

export default MiniPlayer;
