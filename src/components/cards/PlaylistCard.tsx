import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { ListMusic, ChevronRight } from 'lucide-react-native';
import { Playlist } from '../../types';
import { useTheme } from '../../theme/useTheme';
import { radii, shadows, spacing, typography } from '../../theme/tokens';
import WaterButton from '../common/WaterButton';

interface PlaylistCardProps {
  playlist: Playlist;
  onPress: () => void;
  variant?: 'card' | 'row';
  size?: number;
}

/**
 * Spec PlaylistCard: 160px artwork card with mosaic/gradient fallback when no artwork,
 * plus optional 'row' variant for list views.
 */
export const PlaylistCard: React.FC<PlaylistCardProps> = ({
  playlist,
  onPress,
  variant = 'card',
  size = 160,
}) => {
  const { colors, reduceTransparency } = useTheme();

  const renderFallbackMosaic = (iconSize: number) => (
    <View style={styles.mosaicWrap}>
      <View style={[styles.mosaicTile, { backgroundColor: colors.accentSoft }]} />
      <View style={[styles.mosaicTile, { backgroundColor: colors.glassFillStrong }]} />
      <View style={[styles.mosaicTile, { backgroundColor: colors.orbSecondary }]} />
      <View style={[styles.mosaicTile, { backgroundColor: colors.glassFill }]} />
      <View style={styles.mosaicCenterIcon}>
        <ListMusic size={iconSize} color={colors.textPrimary} />
      </View>
    </View>
  );

  if (variant === 'row') {
    return (
      <WaterButton
        onPress={onPress}
        style={[
          styles.rowContainer,
          shadows.glass,
          {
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
        <View
          style={[
            styles.rowCover,
            { backgroundColor: colors.backgroundElevated },
          ]}
        >
          {playlist.coverUri ? (
            <Image source={{ uri: playlist.coverUri }} style={styles.cover} />
          ) : (
            renderFallbackMosaic(22)
          )}
        </View>
        <View style={styles.infoContainer}>
          <Text style={[styles.rowName, { color: colors.textPrimary }]} numberOfLines={1}>
            {playlist.name}
          </Text>
          <Text style={[styles.count, { color: colors.textSecondary }]}>
            {playlist.songCount} {playlist.songCount === 1 ? 'song' : 'songs'}
          </Text>
        </View>
        <ChevronRight size={20} color={colors.textTertiary} />
      </WaterButton>
    );
  }

  return (
    <WaterButton
      onPress={onPress}
      style={[styles.cardContainer, { width: size }]}
    >
      <View
        style={[
          styles.cardArtwork,
          shadows.artwork,
          {
            width: size,
            height: size,
            backgroundColor: colors.backgroundElevated,
            borderTopColor: colors.glassBorderLight,
            borderLeftColor: colors.glassBorderLight,
            borderRightColor: colors.glassBorderDim,
            borderBottomColor: colors.glassBorderDim,
          },
        ]}
      >
        {playlist.coverUri ? (
          <Image source={{ uri: playlist.coverUri }} style={styles.cover} />
        ) : (
          renderFallbackMosaic(36)
        )}
      </View>
      <Text style={[styles.cardTitle, { color: colors.textPrimary }]} numberOfLines={1}>
        {playlist.name}
      </Text>
      <Text style={[styles.count, { color: colors.textSecondary }]} numberOfLines={1}>
        {playlist.songCount} {playlist.songCount === 1 ? 'song' : 'songs'}
      </Text>
    </WaterButton>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    marginRight: spacing.cardGap,
  },
  cardArtwork: {
    borderRadius: radii.artwork,
    overflow: 'hidden',
    borderWidth: 1,
  },
  cardTitle: {
    ...typography.bodySemibold,
    marginTop: spacing.sm,
  },
  rowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.card,
    padding: spacing.sm + 4,
    marginHorizontal: spacing.screenPadding,
    marginVertical: spacing.xs + 2,
    borderWidth: 1,
  },
  rowCover: {
    width: 56,
    height: 56,
    borderRadius: radii.thumbnail,
    overflow: 'hidden',
    marginRight: spacing.cardGap,
  },
  cover: {
    width: '100%',
    height: '100%',
  },
  mosaicWrap: {
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    position: 'relative',
  },
  mosaicTile: {
    width: '50%',
    height: '50%',
  },
  mosaicCenterIcon: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoContainer: {
    flex: 1,
  },
  rowName: {
    ...typography.headline,
    marginBottom: 2,
  },
  count: {
    ...typography.caption,
    marginTop: 2,
  },
});

export default PlaylistCard;
