import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TouchableWithoutFeedback,
  ScrollView,
} from 'react-native';
import {
  PlayCircle,
  ListPlus,
  Heart,
  FolderPlus,
  Disc3,
  Mic2,
  Info,
  X,
} from 'lucide-react-native';
import { Song } from '../../types';
import { colors } from '../../theme/colors';

interface SongOptionsModalProps {
  visible: boolean;
  song: Song | null;
  onClose: () => void;
  onPlayNext: () => void;
  onAddToQueue: () => void;
  onAddToPlaylist: () => void;
  onToggleFavorite: () => void;
  onGoToAlbum?: () => void;
  onGoToArtist?: () => void;
}

export const SongOptionsModal: React.FC<SongOptionsModalProps> = ({
  visible,
  song,
  onClose,
  onPlayNext,
  onAddToQueue,
  onAddToPlaylist,
  onToggleFavorite,
  onGoToAlbum,
  onGoToArtist,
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
              {/* Header */}
              <View style={styles.header}>
                <View style={styles.songInfo}>
                  <Text style={styles.title} numberOfLines={1}>
                    {song.title}
                  </Text>
                  <Text style={styles.artist} numberOfLines={1}>
                    {song.artist} • {song.album}
                  </Text>
                </View>
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                  <X size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Play Next */}
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => {
                    onPlayNext();
                    onClose();
                  }}
                  style={styles.optionItem}
                >
                  <PlayCircle size={20} color={colors.secondary} />
                  <Text style={styles.optionText}>Play Next</Text>
                </TouchableOpacity>

                {/* Add to Queue */}
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => {
                    onAddToQueue();
                    onClose();
                  }}
                  style={styles.optionItem}
                >
                  <ListPlus size={20} color={colors.primaryLight} />
                  <Text style={styles.optionText}>Add to Playing Queue</Text>
                </TouchableOpacity>

                {/* Add to Playlist */}
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => {
                    onClose();
                    onAddToPlaylist();
                  }}
                  style={styles.optionItem}
                >
                  <FolderPlus size={20} color={colors.textPrimary} />
                  <Text style={styles.optionText}>Add to Playlist</Text>
                </TouchableOpacity>

                {/* Favorite Toggle */}
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => {
                    onToggleFavorite();
                    onClose();
                  }}
                  style={styles.optionItem}
                >
                  <Heart
                    size={20}
                    color={song.isFavorite ? colors.accentRose : colors.textPrimary}
                    fill={song.isFavorite ? colors.accentRose : 'transparent'}
                  />
                  <Text style={styles.optionText}>
                    {song.isFavorite ? 'Remove from Favourites' : 'Add to Favourites'}
                  </Text>
                </TouchableOpacity>

                {/* Go to Album */}
                {onGoToAlbum && (
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => {
                      onClose();
                      onGoToAlbum();
                    }}
                    style={styles.optionItem}
                  >
                    <Disc3 size={20} color={colors.textPrimary} />
                    <Text style={styles.optionText}>Go to Album ({song.album})</Text>
                  </TouchableOpacity>
                )}

                {/* Go to Artist */}
                {onGoToArtist && (
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => {
                      onClose();
                      onGoToArtist();
                    }}
                    style={styles.optionItem}
                  >
                    <Mic2 size={20} color={colors.textPrimary} />
                    <Text style={styles.optionText}>Go to Artist ({song.artist})</Text>
                  </TouchableOpacity>
                )}

                {/* File Details Info Box */}
                <View style={styles.infoBox}>
                  <View style={styles.infoRow}>
                    <Info size={14} color={colors.textMuted} />
                    <Text style={styles.infoLabel}>Path: {song.filePath}</Text>
                  </View>
                  {song.size ? (
                    <Text style={styles.infoLabel}>
                      Size: {(song.size / (1024 * 1024)).toFixed(2)} MB • {song.mimeType}
                    </Text>
                  ) : null}
                </View>
              </ScrollView>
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
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
    marginBottom: 8,
  },
  songInfo: {
    flex: 1,
    marginRight: 12,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  artist: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  closeBtn: {
    padding: 6,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  optionText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
    marginLeft: 16,
  },
  infoBox: {
    marginTop: 16,
    padding: 12,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  infoLabel: {
    fontSize: 11,
    color: colors.textMuted,
    marginLeft: 6,
    flexShrink: 1,
  },
});

export default SongOptionsModal;

