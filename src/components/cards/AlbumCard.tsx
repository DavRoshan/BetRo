import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Disc3, Play } from 'lucide-react-native';
import { Album } from '../../types';
import { colors } from '../../theme/colors';

interface AlbumCardProps {
  album: Album;
  onPress: () => void;
  onPlayPress?: () => void;
  size?: number;
}

export const AlbumCard: React.FC<AlbumCardProps> = ({
  album,
  onPress,
  onPlayPress,
  size = 150,
}) => {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[styles.container, { width: size }]}
    >
      <View style={[styles.artworkContainer, { width: size, height: size }]}>
        {album.artworkUri ? (
          <Image source={{ uri: album.artworkUri }} style={styles.artwork} />
        ) : (
          <View style={styles.placeholderArtwork}>
            <Disc3 size={size * 0.4} color={colors.primaryLight} />
          </View>
        )}
        {onPlayPress && (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={onPlayPress}
            style={styles.playButton}
          >
            <Play size={16} color="#FFFFFF" fill="#FFFFFF" />
          </TouchableOpacity>
        )}
      </View>
      <Text style={styles.title} numberOfLines={1}>
        {album.title}
      </Text>
      <Text style={styles.subtitle} numberOfLines={1}>
        {album.artist} • {album.songCount} {album.songCount === 1 ? 'track' : 'tracks'}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginRight: 14,
    marginVertical: 6,
  },
  artworkContainer: {
    borderRadius: 16,
    backgroundColor: colors.surfaceElevated,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: colors.border,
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
    backgroundColor: colors.surfaceElevated,
  },
  playButton: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 6,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 8,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
});

export default AlbumCard;

