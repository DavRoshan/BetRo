import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { ListMusic, ChevronRight } from 'lucide-react-native';
import { Playlist } from '../../types';
import { colors } from '../../theme/colors';

interface PlaylistCardProps {
  playlist: Playlist;
  onPress: () => void;
}

export const PlaylistCard: React.FC<PlaylistCardProps> = ({ playlist, onPress }) => {
  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onPress}
      style={styles.container}
    >
      <View style={styles.coverContainer}>
        {playlist.coverUri ? (
          <Image source={{ uri: playlist.coverUri }} style={styles.cover} />
        ) : (
          <View style={styles.placeholderCover}>
            <ListMusic size={26} color={colors.primaryLight} />
          </View>
        )}
      </View>
      <View style={styles.infoContainer}>
        <Text style={styles.name} numberOfLines={1}>
          {playlist.name}
        </Text>
        <Text style={styles.count}>
          {playlist.songCount} {playlist.songCount === 1 ? 'song' : 'songs'}
        </Text>
      </View>
      <ChevronRight size={20} color={colors.textMuted} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    borderRadius: 14,
    padding: 12,
    marginHorizontal: 16,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  coverContainer: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: 'rgba(139, 92, 246, 0.15)',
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
    color: colors.textPrimary,
    marginBottom: 4,
  },
  count: {
    fontSize: 12,
    color: colors.textSecondary,
  },
});

export default PlaylistCard;

