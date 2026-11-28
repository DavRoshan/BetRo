import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { Mic2 } from 'lucide-react-native';
import { Artist } from '../../types';
import { useTheme } from '../../theme/useTheme';
import WaterButton from '../common/WaterButton';

interface ArtistCardProps {
  artist: Artist;
  onPress: () => void;
  size?: number;
}

export const ArtistCard: React.FC<ArtistCardProps> = ({
  artist,
  onPress,
  size = 100,
}) => {
  const { colors } = useTheme();

  return (
    <WaterButton
      onPress={onPress}
      scaleTo={0.95}
      style={[
        styles.container,
        {
          width: size + 18,
          backgroundColor: colors.glassBackground,
          borderColor: colors.glassBorder,
        },
      ]}
    >
      <View
        style={[
          styles.avatarContainer,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: colors.surfaceHighlight,
            borderColor: colors.glassBorder,
          },
        ]}
      >
        {artist.artworkUri ? (
          <Image source={{ uri: artist.artworkUri }} style={styles.avatar} />
        ) : (
          <View style={styles.placeholder}>
            <Mic2 size={size * 0.36} color={colors.secondary} />
          </View>
        )}
      </View>
      <Text style={[styles.name, { color: colors.textPrimary }]} numberOfLines={1}>
        {artist.name}
      </Text>
      <Text style={[styles.subtitle, { color: colors.textMuted }]} numberOfLines={1}>
        {artist.songCount} {artist.songCount === 1 ? 'song' : 'songs'}
      </Text>
    </WaterButton>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginRight: 12,
    marginVertical: 6,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  avatarContainer: {
    overflow: 'hidden',
    borderWidth: 1.5,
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
    fontSize: 13,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 11,
    marginTop: 2,
    textAlign: 'center',
  },
});

export default ArtistCard;
