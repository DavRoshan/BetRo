import React, { useEffect, useRef } from 'react';
import { Animated, View, Text, StyleSheet, Image } from 'react-native';
import { Music, MoreHorizontal, Heart, Volume2 } from 'lucide-react-native';
import { Song } from '../../types';
import { useTheme } from '../../theme/useTheme';
import { radii, spacing, typography } from '../../theme/tokens';
import WaterButton from '../common/WaterButton';

interface SongItemCardProps {
  song: Song;
  trackNumber?: number;
  isActive?: boolean;
  isPlaying?: boolean;
  onPress: () => void;
  onFavoritePress?: () => void;
  onOptionsPress?: () => void;
}

const EqualizerIndicator: React.FC<{ active: boolean; color: string }> = ({
  active,
  color,
}) => {
  const { reduceMotion } = useTheme();
  const bar1 = useRef(new Animated.Value(0.4)).current;
  const bar2 = useRef(new Animated.Value(0.9)).current;
  const bar3 = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    if (!active || reduceMotion) {
      bar1.setValue(0.5);
      bar2.setValue(0.85);
      bar3.setValue(0.45);
      return;
    }
    const animateBar = (val: Animated.Value, duration: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(val, { toValue: 1, duration, useNativeDriver: true }),
          Animated.timing(val, { toValue: 0.25, duration, useNativeDriver: true }),
        ])
      );
    const a1 = animateBar(bar1, 380);
    const a2 = animateBar(bar2, 290);
    const a3 = animateBar(bar3, 440);
    a1.start();
    a2.start();
    a3.start();
    return () => {
      a1.stop();
      a2.stop();
      a3.stop();
    };
  }, [active, reduceMotion, bar1, bar2, bar3]);

  return (
    <View style={styles.eqRow}>
      {[bar1, bar2, bar3].map((anim, i) => (
        <Animated.View
          key={i}
          style={[
            styles.eqBar,
            { backgroundColor: color, transform: [{ scaleY: anim }] },
          ]}
        />
      ))}
    </View>
  );
};

/**
 * Spec SongListItem: 56px artwork (radius 8), title (headline), artist (caption),
 * trailing more button, no heavy dividers, animated equalizer icon when playing.
 */
export const SongItemCard: React.FC<SongItemCardProps> = ({
  song,
  trackNumber,
  isActive = false,
  isPlaying = false,
  onPress,
  onFavoritePress,
  onOptionsPress,
}) => {
  const { colors, reduceTransparency } = useTheme();

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const remainingSecs = Math.floor(sec % 60);
    return `${mins}:${remainingSecs < 10 ? '0' : ''}${remainingSecs}`;
  };

  return (
    <WaterButton
      onPress={onPress}
      style={[
        styles.container,
        isActive && styles.activeBorder,
        isActive && {
          backgroundColor: reduceTransparency
            ? colors.backgroundElevated
            : colors.glassFillStrong,
          borderColor: colors.glassBorderLight,
        },
      ]}
    >
      {trackNumber !== undefined && (
        <View style={styles.trackNumSlot}>
          {isActive ? (
            <EqualizerIndicator active={isPlaying} color={colors.accent} />
          ) : (
            <Text style={[styles.trackNum, { color: colors.textTertiary }]}>
              {trackNumber}
            </Text>
          )}
        </View>
      )}
      <View
        style={[
          styles.artworkContainer,
          {
            backgroundColor: colors.glassFill,
            borderColor: colors.glassBorderDim,
          },
        ]}
      >
        {song.artworkUri ? (
          <Image source={{ uri: song.artworkUri }} style={styles.artwork} />
        ) : (
          <View style={styles.placeholderArtwork}>
            <Music size={20} color={colors.textSecondary} />
          </View>
        )}
        {isActive && (
          <View style={[styles.playingOverlay, { backgroundColor: colors.scrimMedium }]}>
            <EqualizerIndicator active={isPlaying} color={colors.accent} />
          </View>
        )}
      </View>

      <View style={styles.infoContainer}>
        <View style={styles.titleRow}>
          <Text
            style={[
              styles.title,
              { color: isActive ? colors.accent : colors.textPrimary },
            ]}
            numberOfLines={1}
          >
            {song.title}
          </Text>
          {isActive && (
            <Volume2 size={14} color={colors.accent} style={styles.activeSpeaker} />
          )}
        </View>
        <Text style={[styles.artist, { color: colors.textSecondary }]} numberOfLines={1}>
          {isActive ? `${song.artist} • Active Track` : song.artist}
        </Text>
      </View>

      <Text style={[styles.durationCol, { color: colors.textTertiary }]}>
        {formatDuration(song.duration)}
      </Text>

      {onFavoritePress && (
        <WaterButton
          onPress={onFavoritePress}
          haptic
          accessibilityLabel={song.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          style={styles.actionIcon}
        >
          <Heart
            size={18}
            color={song.isFavorite ? colors.accent : colors.textSecondary}
            fill={song.isFavorite ? colors.accent : 'transparent'}
          />
        </WaterButton>
      )}

      {onOptionsPress && (
        <WaterButton
          onPress={onOptionsPress}
          accessibilityLabel={`More options for ${song.title}`}
          style={styles.actionIcon}
        >
          <MoreHorizontal size={20} color={colors.textSecondary} />
        </WaterButton>
      )}
    </WaterButton>
  );
};

export const SongListItem = SongItemCard;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.screenPadding,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
  },
  activeBorder: {
    borderWidth: 1,
  },
  trackNumSlot: {
    width: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs,
  },
  trackNum: {
    ...typography.caption,
    textAlign: 'center',
    fontWeight: '600',
  },
  durationCol: {
    ...typography.caption,
    marginRight: spacing.xs,
  },
  artworkContainer: {
    width: 56,
    height: 56,
    borderRadius: radii.thumbnail,
    overflow: 'hidden',
    borderWidth: 1,
    position: 'relative',
    marginRight: spacing.cardGap,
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
  playingOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eqRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 16,
    gap: 3,
  },
  eqBar: {
    width: 3,
    height: 16,
    borderRadius: radii.pill,
  },
  infoContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  title: {
    ...typography.headline,
    flexShrink: 1,
  },
  activeSpeaker: {
    flexShrink: 0,
  },
  artist: {
    ...typography.caption,
    marginTop: 3,
  },
  actionIcon: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
  },
});

export default SongItemCard;
