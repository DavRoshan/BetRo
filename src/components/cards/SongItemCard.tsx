import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Music, MoreVertical, Heart, Volume2 } from 'lucide-react-native';
import { Song } from '../../types';
import { colors } from '../../theme/colors';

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
  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const remainingSecs = Math.floor(sec % 60);
    return `${mins}:${remainingSecs < 10 ? '0' : ''}${remainingSecs}`;
  };

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onPress}
      style={[
        styles.container,
        isActive && styles.activeContainer,
      ]}
    >
      {/* Artwork */}
      <View style={styles.artworkContainer}>
        {song.artworkUri ? (
          <Image source={{ uri: song.artworkUri }} style={styles.artwork} />
        ) : (
          <View style={styles.placeholderArtwork}>
            <Music size={20} color={colors.primaryLight} />
          </View>
        )}
        {isActive && (
          <View style={styles.playingOverlay}>
            <Volume2 size={16} color={colors.secondary} />
          </View>
        )}
      </View>

      {/* Title & Artist */}
      <View style={styles.infoContainer}>
        <Text
          style={[styles.title, isActive && styles.activeTitle]}
          numberOfLines={1}
        >
          {song.title}
        </Text>
        <Text style={styles.artist} numberOfLines={1}>
          {song.artist} • {formatDuration(song.duration)}
        </Text>
      </View>

      {/* Favorite Button */}
      {onFavoritePress && (
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onFavoritePress}
          style={styles.actionIcon}
          hitSlop={{ top: 10, bottom: 10, left: 8, right: 8 }}
        >
          <Heart
            size={18}
            color={song.isFavorite ? colors.accentRose : colors.textMuted}
            fill={song.isFavorite ? colors.accentRose : 'transparent'}
          />
        </TouchableOpacity>
      )}

      {/* More Options */}
      {onOptionsPress && (
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onOptionsPress}
          style={styles.actionIcon}
          hitSlop={{ top: 10, bottom: 10, left: 8, right: 8 }}
        >
          <MoreVertical size={18} color={colors.textMuted} />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
    marginHorizontal: 8,
    marginVertical: 2,
    backgroundColor: 'transparent',
  },
  activeContainer: {
    backgroundColor: 'rgba(139, 92, 246, 0.12)',
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
  },
  artworkContainer: {
    width: 48,
    height: 48,
    borderRadius: 10,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: colors.surfaceElevated,
  },
  artwork: {
    width: '100%',
    height: '100%',
    borderRadius: 10,
  },
  placeholderArtwork: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10, 10, 15, 0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoContainer: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 3,
  },
  activeTitle: {
    color: colors.secondary,
    fontWeight: '700',
  },
  artist: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  actionIcon: {
    padding: 6,
    marginLeft: 4,
  },
});

export default SongItemCard;

