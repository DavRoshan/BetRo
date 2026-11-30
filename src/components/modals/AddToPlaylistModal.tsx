import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { Plus, ListMusic, X } from 'lucide-react-native';
import { Playlist, Song } from '../../types';
import { useTheme } from '../../theme/useTheme';
import { radii, spacing, typography } from '../../theme/tokens';
import GlassBottomSheet from './GlassBottomSheet';
import IconGlassButton from '../common/IconGlassButton';
import GlassButton from '../common/GlassButton';
import WaterButton from '../common/WaterButton';

interface AddToPlaylistModalProps {
  visible: boolean;
  song: Song | null;
  playlists: Playlist[];
  onClose: () => void;
  onSelectPlaylist: (playlistId: string) => void;
  onCreateNewPlaylist: () => void;
}

export const AddToPlaylistModal: React.FC<AddToPlaylistModalProps> = ({
  visible,
  song,
  playlists,
  onClose,
  onSelectPlaylist,
  onCreateNewPlaylist,
}) => {
  const { colors } = useTheme();
  if (!song) {
    return null;
  }

  return (
    <GlassBottomSheet visible={visible} onClose={onClose}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            Add to Playlist
          </Text>
          <Text style={[styles.songTitle, { color: colors.textSecondary }]} numberOfLines={1}>
            {song.title} • {song.artist}
          </Text>
        </View>
        <IconGlassButton
          onPress={onClose}
          accessibilityLabel="Close"
          icon={<X size={20} color={colors.textPrimary} />}
        />
      </View>

      <GlassButton
        onPress={() => {
          onClose();
          onCreateNewPlaylist();
        }}
        style={styles.newPlaylistBtn}
      >
        <Plus size={18} color={colors.accent} />
        <Text style={[styles.newPlaylistText, { color: colors.accent }]}>
          New Playlist
        </Text>
      </GlassButton>

      <FlatList
        data={playlists}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <WaterButton
            onPress={() => {
              onSelectPlaylist(item.id);
              onClose();
            }}
            style={styles.playlistItem}
          >
            <View style={[styles.iconBox, { backgroundColor: colors.glassFill }]}>
              <ListMusic size={20} color={colors.textPrimary} />
            </View>
            <View style={styles.playlistDetails}>
              <Text style={[styles.playlistName, { color: colors.textPrimary }]}>
                {item.name}
              </Text>
              <Text style={[styles.playlistCount, { color: colors.textSecondary }]}>
                {item.songCount} {item.songCount === 1 ? 'song' : 'songs'}
              </Text>
            </View>
          </WaterButton>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              No playlists yet.
            </Text>
          </View>
        }
        style={styles.list}
      />
    </GlassBottomSheet>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  headerText: {
    flex: 1,
    marginRight: spacing.sm,
  },
  title: {
    ...typography.title,
  },
  songTitle: {
    ...typography.caption,
    marginTop: 2,
  },
  newPlaylistBtn: {
    marginBottom: spacing.md,
    justifyContent: 'center',
  },
  newPlaylistText: {
    ...typography.bodySemibold,
  },
  list: {
    maxHeight: 300,
  },
  playlistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    gap: spacing.cardGap,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: radii.thumbnail,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playlistDetails: {
    flex: 1,
  },
  playlistName: {
    ...typography.headline,
  },
  playlistCount: {
    ...typography.caption,
    marginTop: 2,
  },
  empty: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    ...typography.body,
  },
});

export default AddToPlaylistModal;
