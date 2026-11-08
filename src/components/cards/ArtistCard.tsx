import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Mic2 } from 'lucide-react-native';
import { Artist } from '../../types';
import { colors } from '../../theme/colors';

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
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[styles.container, { width: size + 16 }]}
    >
      <View
        style={[
          styles.avatarContainer,
          { width: size, height: size, borderRadius: size / 2 },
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
      <Text style={styles.name} numberOfLines={1}>
        {artist.name}
      </Text>
      <Text style={styles.subtitle} numberOfLines={1}>
        {artist.songCount} {artist.songCount === 1 ? 'song' : 'songs'}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginRight: 12,
    marginVertical: 6,
  },
  avatarContainer: {
    overflow: 'hidden',
    backgroundColor: colors.surfaceElevated,
    borderWidth: 2,
    borderColor: colors.border,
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
    backgroundColor: colors.surfaceElevated,
  },
  name: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
    marginTop: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
    textAlign: 'center',
  },
});

export default ArtistCard;

