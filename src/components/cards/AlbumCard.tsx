import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { Disc3, Play } from 'lucide-react-native';
import { Album } from '../../types';
import { useTheme } from '../../theme/useTheme';
import { radii, shadows, spacing, typography } from '../../theme/tokens';
import WaterButton from '../common/WaterButton';

interface AlbumCardProps {
  album: Album;
  onPress: () => void;
  onPlayPress?: () => void;
  size?: number;
  noMargin?: boolean;
}

/**
 * Spec AlbumCard: 160px artwork (radius 20, soft shadow), title below (15 semibold), artist (caption).
 */
export const AlbumCard: React.FC<AlbumCardProps> = ({
  album,
  onPress,
  onPlayPress,
  size = 160,
  noMargin = false,
}) => {
  const { colors, reduceTransparency } = useTheme();

  return (
    <WaterButton
      onPress={onPress}
      style={[!noMargin && styles.container, { width: size }]}
    >
      <View
        style={[
          styles.artworkContainer,
          shadows.artwork,
          {
            width: size,
            height: size,
            backgroundColor: reduceTransparency
              ? colors.backgroundElevated
              : colors.glassFill,
            borderTopColor: colors.glassBorderLight,
            borderLeftColor: colors.glassBorderLight,
            borderRightColor: colors.glassBorderDim,
            borderBottomColor: colors.glassBorderDim,
          },
        ]}
      >
        {album.artworkUri ? (
          <Image source={{ uri: album.artworkUri }} style={styles.artwork} />
        ) : (
          <View style={styles.placeholderArtwork}>
            <Disc3 size={size * 0.34} color={colors.textSecondary} />
          </View>
        )}
        {onPlayPress && (
          <WaterButton
            onPress={onPlayPress}
            haptic
            rippleColor={colors.waterRipple}
            accessibilityLabel={`Play ${album.title}`}
            style={[
              styles.playButton,
              shadows.glass,
              {
                backgroundColor: colors.glassFillStrong,
                borderTopColor: colors.glassBorderLight,
                borderLeftColor: colors.glassBorderLight,
                borderRightColor: colors.glassBorderDim,
                borderBottomColor: colors.glassBorderDim,
              },
            ]}
          >
            <Play size={16} color={colors.textPrimary} fill={colors.textPrimary} />
          </WaterButton>
        )}
      </View>
      <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
        {album.title}
      </Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]} numberOfLines={1}>
        {album.artist}
      </Text>
    </WaterButton>
  );
};

const styles = StyleSheet.create({
  container: {
    marginRight: spacing.cardGap,
  },
  artworkContainer: {
    borderRadius: radii.artwork,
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
    bottom: spacing.sm,
    right: spacing.sm,
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...typography.bodySemibold,
    marginTop: spacing.sm,
  },
  subtitle: {
    ...typography.caption,
    marginTop: 2,
  },
});

export default AlbumCard;
