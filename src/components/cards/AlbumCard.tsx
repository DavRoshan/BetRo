import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { Disc3, Play } from 'lucide-react-native';
import { Album } from '../../types';
import { useTheme } from '../../theme/useTheme';
import WaterButton from '../common/WaterButton';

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
  const { colors } = useTheme();

  return (
    <WaterButton
      onPress={onPress}
      scaleTo={0.96}
      style={[
        styles.container,
        {
          width: size,
          backgroundColor: colors.glassBackground,
          borderColor: colors.glassBorder,
          shadowColor: colors.shadowColor,
        },
      ]}
    >
      <View
        style={[
          styles.artworkContainer,
          {
            width: size - 16,
            height: size - 16,
            backgroundColor: colors.surfaceHighlight,
            borderColor: colors.glassBorder,
          },
        ]}
      >
        {album.artworkUri ? (
          <Image source={{ uri: album.artworkUri }} style={styles.artwork} />
        ) : (
          <View style={styles.placeholderArtwork}>
            <Disc3 size={size * 0.36} color={colors.primaryLight} />
          </View>
        )}
        {onPlayPress && (
          <WaterButton
            onPress={onPlayPress}
            rippleColor="rgba(255, 255, 255, 0.5)"
            style={[
              styles.playButton,
              {
                backgroundColor: colors.primary,
                shadowColor: colors.primary,
              },
            ]}
          >
            <Play size={15} color="#FFFFFF" fill="#FFFFFF" />
          </WaterButton>
        )}
      </View>
      <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
        {album.title}
      </Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]} numberOfLines={1}>
        {album.artist} • {album.songCount} {album.songCount === 1 ? 'track' : 'tracks'}
      </Text>
    </WaterButton>
  );
};

const styles = StyleSheet.create({
  container: {
    marginRight: 14,
    marginVertical: 6,
    padding: 8,
    borderRadius: 28,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 4,
  },
  artworkContainer: {
    borderRadius: 22,
    overflow: 'hidden',
    position: 'relative',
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
  playButton: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 8,
    marginBottom: 2,
    paddingHorizontal: 2,
  },
  subtitle: {
    fontSize: 11,
    paddingHorizontal: 2,
    marginBottom: 2,
  },
});

export default AlbumCard;
