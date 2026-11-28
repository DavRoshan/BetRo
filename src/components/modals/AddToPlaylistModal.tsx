import React from 'react';
import {
  Modal,
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableWithoutFeedback,
} from 'react-native';
import { Plus, ListMusic, X } from 'lucide-react-native';
import { Playlist, Song } from '../../types';
import { useTheme } from '../../theme/useTheme';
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
  if (!song) {return null;}

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
          <TouchableWithoutFeedback>
            <View
              style={[
                styles.container,
                {
                  backgroundColor: colors.glassStrong,
                  borderColor: colors.glassBorder,
                },
              ]}
            >
              <View style={styles.header}>
                <View>
                  <Text style={[styles.title, { color: colors.textPrimary }]}>
                    Add to Playlist
                  </Text>
                  <Text style={[styles.songTitle, { color: colors.textMuted }]} numberOfLines={1}>
                    {song.title} - {song.artist}
                  </Text>
                </View>
                <WaterButton onPress={onClose} style={styles.closeBtn}>
                  <X size={20} color={colors.textSecondary} />
                </WaterButton>
              </View>

              <WaterButton
                onPress={() => {
                  onClose();
                  onCreateNewPlaylist();
                }}
                style={[
                  styles.newPlaylistBtn,
                  {
                    backgroundColor: colors.secondaryGlow,
                    borderColor: colors.glassBorder,
                  },
                ]}
              >
                <View style={[styles.plusIcon, { backgroundColor: colors.secondaryGlow }]}>
                  <Plus size={20} color={colors.secondary} />
                </View>
                <Text style={[styles.newPlaylistText, { color: colors.secondary }]}>
                  New Playlist
                </Text>
              </WaterButton>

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
                    style={[styles.playlistItem, { borderBottomColor: colors.divider }]}
                  >
                    <ListMusic size={22} color={colors.primaryLight} />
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
                    <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                      No playlists yet.
                    </Text>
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
    justifyContent: 'flex-end',
  },
  container: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 36,
    maxHeight: '75%',
    borderWidth: 1,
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
  },
  songTitle: {
    fontSize: 12,
    marginTop: 2,
    maxWidth: 260,
  },
  closeBtn: {
    padding: 8,
    borderRadius: 16,
  },
  newPlaylistBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  plusIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  newPlaylistText: {
    fontSize: 15,
    fontWeight: '700',
  },
  list: {
    marginTop: 6,
  },
  playlistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderBottomWidth: 1,
    borderRadius: 12,
  },
  playlistDetails: {
    marginLeft: 14,
  },
  playlistName: {
    fontSize: 15,
    fontWeight: '600',
  },
  playlistCount: {
    fontSize: 12,
    marginTop: 2,
  },
  empty: {
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
  },
});

export default AddToPlaylistModal;
