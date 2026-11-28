import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { Music, MoreVertical, Heart, Volume2 } from 'lucide-react-native';
import { Song } from '../../types';
import { useTheme } from '../../theme/useTheme';
import { radii, spacing } from '../../theme/tokens';
import WaterButton from '../common/WaterButton';

interface SongItemCardProps {
  song: Song;
  isActive?: boolean;
  isPlaying?: boolean;
  onPress: () => void;
  onFavoritePress?: () => void;
  onOptionsPress?: () => void;
}

export const SongItemCard: React.FC<SongItemCardProps> = ({
  song,
  isActive = false,
  isPlaying: _isPlaying = false,
  onPress,
  onFavoritePress,
  onOptionsPress,
}) => {
  const { colors } = useTheme();

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const remainingSecs = Math.floor(sec % 60);
    return `${mins}:${remainingSecs < 10 ? '0' : ''}${remainingSecs}`;
  };

  return (
    <WaterButton
      onPress={onPress}
      scaleTo={0.97}
      style={[
        styles.container,
        {
          backgroundColor: isActive ? colors.primaryGlow : colors.glassBackground,
          borderColor: isActive ? colors.primary : colors.glassBorder,
        },
      ]}
    >
      {/* 8px Rounded Thumbnail */}
      <View
        style={[
          styles.artworkContainer,
          {
            backgroundColor: colors.surfaceHighlight,
            borderColor: colors.glassBorder,
          },
        ]}
      >
        {song.artworkUri ? (
          <Image source={{ uri: song.artworkUri }} style={styles.artwork} />
        ) : (
          <View style={styles.placeholderArtwork}>
            <Music size={20} color={colors.primaryLight} />
          </View>
        )}
        {isActive && (
          <View style={styles.playingOverlay}>
            <Volume2 size={16} color={colors.primary} />
          </View>
        )}
      </View>

      {/* Title & Artist */}
      <View style={styles.infoContainer}>
        <Text
          style={[
            styles.title,
            { color: isActive ? colors.primary : colors.textPrimary },
            isActive && styles.activeTitle,
          ]}
          numberOfLines={1}
        >
          {song.title}
        </Text>
        <Text style={[styles.artist, { color: colors.textSecondary }]} numberOfLines={1}>
          {song.artist} • {formatDuration(song.duration)}
        </Text>
      </View>

      {/* Favorite Button (44px touch target) */}
      {onFavoritePress && (
        <WaterButton
          onPress={onFavoritePress}
          haptic
          style={styles.actionIcon}
        >
          <Heart
            size={18}
            color={song.isFavorite ? colors.accentRose : colors.textMuted}
            fill={song.isFavorite ? colors.accentRose : 'transparent'}
          />
        </WaterButton>
      )}

      {/* More Options (44px touch target) */}
      {onOptionsPress && (
        <WaterButton
          onPress={onOptionsPress}
          style={styles.actionIcon}
        >
          <MoreVertical size={18} color={colors.textMuted} />
        </WaterButton>
      )}
    </WaterButton>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.sm + 2,
    borderRadius: radii.md + 2,
    marginHorizontal: spacing.md,
    marginVertical: spacing.xs,
    borderWidth: 1,
  },
  artworkContainer: {
    width: 48,
    height: 48,
    borderRadius: radii.thumb,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
  },
  artwork: {
    width: '100%',
    height: '100%',
    borderRadius: radii.thumb,
  },
  placeholderArtwork: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoContainer: {
    flex: 1,
    marginLeft: spacing.sm + 4,
    marginRight: spacing.xs,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 3,
  },
  activeTitle: {
    fontWeight: '700',
  },
  artist: {
    fontSize: 12,
  },
  actionIcon: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
  },
});

export default SongItemCard;
