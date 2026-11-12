import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  TouchableWithoutFeedback,
} from 'react-native';
import { Plus, ListMusic, X } from 'lucide-react-native';
import { Playlist, Song } from '../../types';
import { colors } from '../../theme/colors';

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
  if (!song) {return null;}

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.container}>
              <View style={styles.header}>
                <View>
                  <Text style={styles.title}>Add to Playlist</Text>
                  <Text style={styles.songTitle} numberOfLines={1}>
                    {song.title} - {song.artist}
                  </Text>
                </View>
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                  <X size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => {
                  onClose();
                  onCreateNewPlaylist();
                }}
                style={styles.newPlaylistBtn}
              >
                <View style={styles.plusIcon}>
                  <Plus size={20} color={colors.secondary} />
                </View>
                <Text style={styles.newPlaylistText}>New Playlist</Text>
              </TouchableOpacity>

              <FlatList
                data={playlists}
                keyExtractor={item => item.id}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => {
                      onSelectPlaylist(item.id);
                      onClose();
                    }}
                    style={styles.playlistItem}
                  >
                    <ListMusic size={22} color={colors.primaryLight} />
                    <View style={styles.playlistDetails}>
                      <Text style={styles.playlistName}>{item.name}</Text>
                      <Text style={styles.playlistCount}>
                        {item.songCount} {item.songCount === 1 ? 'song' : 'songs'}
                      </Text>
                    </View>
                  </TouchableOpacity>
                )}
                ListEmptyComponent={
                  <View style={styles.empty}>
                    <Text style={styles.emptyText}>No playlists yet.</Text>
                  </View>
                }
                style={styles.list}
              />
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(10, 10, 15, 0.75)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: colors.surfaceElevated,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 36,
    maxHeight: '75%',
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  songTitle: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
    maxWidth: 260,
  },
  closeBtn: {
    padding: 6,
  },
  newPlaylistBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    padding: 12,
    borderRadius: 14,
    marginBottom: 12,
  },
  plusIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  newPlaylistText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.secondary,
  },
  list: {
    marginTop: 6,
  },
  playlistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  playlistDetails: {
    marginLeft: 14,
  },
  playlistName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  playlistCount: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  empty: {
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 14,
  },
});

export default AddToPlaylistModal;

