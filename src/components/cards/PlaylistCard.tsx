import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { ListMusic, ChevronRight } from 'lucide-react-native';
import { Playlist } from '../../types';
import { useTheme } from '../../theme/useTheme';
import WaterButton from '../common/WaterButton';

interface PlaylistCardProps {
  playlist: Playlist;
  onPress: () => void;
}

export const PlaylistCard: React.FC<PlaylistCardProps> = ({ playlist, onPress }) => {
  const { colors } = useTheme();

  return (
    <WaterButton
      onPress={onPress}
      scaleTo={0.97}
      style={[
        styles.container,
        {
          backgroundColor: colors.glassBackground,
          borderColor: colors.glassBorder,
        },
      ]}
    >
      <View style={[styles.coverContainer, { backgroundColor: colors.primaryGlow }]}>
        {playlist.coverUri ? (
          <Image source={{ uri: playlist.coverUri }} style={styles.cover} />
        ) : (
          <View style={styles.placeholderCover}>
            <ListMusic size={26} color={colors.primaryLight} />
          </View>
        )}
      </View>
      <View style={styles.infoContainer}>
        <Text style={[styles.name, { color: colors.textPrimary }]} numberOfLines={1}>
          {playlist.name}
        </Text>
        <Text style={[styles.count, { color: colors.textSecondary }]}>
          {playlist.songCount} {playlist.songCount === 1 ? 'song' : 'songs'}
        </Text>
      </View>
      <ChevronRight size={20} color={colors.textMuted} />
    </WaterButton>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 26,
    padding: 12,
    marginHorizontal: 16,
    marginVertical: 5,
    borderWidth: 1,
  },
  coverContainer: {
    width: 52,
    height: 52,
    borderRadius: 26,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  cover: {
    width: '100%',
    height: '100%',
  },
  placeholderCover: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoContainer: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  count: {
    fontSize: 12,
  },
});

export default PlaylistCard;
