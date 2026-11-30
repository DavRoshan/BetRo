import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { Mic2 } from 'lucide-react-native';
import { Artist } from '../../types';
import { useTheme } from '../../theme/useTheme';
import { radii, shadows, spacing, typography } from '../../theme/tokens';
import WaterButton from '../common/WaterButton';

interface ArtistCardProps {
  artist: Artist;
  onPress: () => void;
  size?: number;
  noMargin?: boolean;
}

export const ArtistCard: React.FC<ArtistCardProps> = ({
  artist,
  onPress,
  size = 104,
  noMargin = false,
}) => {
  const { colors, reduceTransparency } = useTheme();

  return (
    <WaterButton
      onPress={onPress}
      style={[!noMargin && styles.container, { width: noMargin ? size : size + spacing.md }]}
    >
      <View
        style={[
          styles.avatarContainer,
          shadows.artwork,
          {
            width: size,
            height: size,
            borderRadius: radii.pill,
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
        {artist.artworkUri ? (
          <Image source={{ uri: artist.artworkUri }} style={styles.avatar} />
        ) : (
          <View style={styles.placeholder}>
            <Mic2 size={size * 0.34} color={colors.textSecondary} />
          </View>
        )}
      </View>
      <Text style={[styles.name, { color: colors.textPrimary }]} numberOfLines={1}>
        {artist.name}
      </Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]} numberOfLines={1}>
        {artist.songCount} {artist.songCount === 1 ? 'song' : 'songs'}
      </Text>
    </WaterButton>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginRight: spacing.cardGap,
    paddingVertical: spacing.xs,
  },
  avatarContainer: {
    overflow: 'hidden',
    borderWidth: 1,
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    ...typography.bodySemibold,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.caption,
    marginTop: 2,
    textAlign: 'center',
  },
});

export default ArtistCard;
