import React from 'react';
import {
  Modal,
  View,
  Text,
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
import { useTheme } from '../../theme/useTheme';
import WaterButton from '../common/WaterButton';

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
              {/* Header */}
              <View style={[styles.header, { borderBottomColor: colors.divider }]}>
                <View style={styles.songInfo}>
                  <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
                    {song.title}
                  </Text>
                  <Text style={[styles.artist, { color: colors.textSecondary }]} numberOfLines={1}>
                    {song.artist} • {song.album}
                  </Text>
                </View>
                <WaterButton onPress={onClose} style={styles.closeBtn}>
                  <X size={20} color={colors.textSecondary} />
                </WaterButton>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                <WaterButton
                  onPress={() => {
                    onPlayNext();
                    onClose();
                  }}
                  style={[styles.optionItem, { borderBottomColor: colors.divider }]}
                >
                  <PlayCircle size={20} color={colors.secondary} />
                  <Text style={[styles.optionText, { color: colors.textPrimary }]}>Play Next</Text>
                </WaterButton>

                <WaterButton
                  onPress={() => {
                    onAddToQueue();
                    onClose();
                  }}
                  style={[styles.optionItem, { borderBottomColor: colors.divider }]}
                >
                  <ListPlus size={20} color={colors.primaryLight} />
                  <Text style={[styles.optionText, { color: colors.textPrimary }]}>
                    Add to Playing Queue
                  </Text>
                </WaterButton>

                <WaterButton
                  onPress={() => {
                    onClose();
                    onAddToPlaylist();
                  }}
                  style={[styles.optionItem, { borderBottomColor: colors.divider }]}
                >
                  <FolderPlus size={20} color={colors.textPrimary} />
                  <Text style={[styles.optionText, { color: colors.textPrimary }]}>
                    Add to Playlist
                  </Text>
                </WaterButton>

                <WaterButton
                  onPress={() => {
                    onToggleFavorite();
                    onClose();
                  }}
                  style={[styles.optionItem, { borderBottomColor: colors.divider }]}
                >
                  <Heart
                    size={20}
                    color={song.isFavorite ? colors.accentRose : colors.textPrimary}
                    fill={song.isFavorite ? colors.accentRose : 'transparent'}
                  />
                  <Text style={[styles.optionText, { color: colors.textPrimary }]}>
                    {song.isFavorite ? 'Remove from Favourites' : 'Add to Favourites'}
                  </Text>
                </WaterButton>

                {onGoToAlbum && (
                  <WaterButton
                    onPress={() => {
                      onClose();
                      onGoToAlbum();
                    }}
                    style={[styles.optionItem, { borderBottomColor: colors.divider }]}
                  >
                    <Disc3 size={20} color={colors.textPrimary} />
                    <Text style={[styles.optionText, { color: colors.textPrimary }]}>
                      Go to Album ({song.album})
                    </Text>
                  </WaterButton>
                )}

                {onGoToArtist && (
                  <WaterButton
                    onPress={() => {
                      onClose();
                      onGoToArtist();
                    }}
                    style={[styles.optionItem, { borderBottomColor: colors.divider }]}
                  >
                    <Mic2 size={20} color={colors.textPrimary} />
                    <Text style={[styles.optionText, { color: colors.textPrimary }]}>
                      Go to Artist ({song.artist})
                    </Text>
                  </WaterButton>
                )}

                <View
                  style={[
                    styles.infoBox,
                    {
                      backgroundColor: colors.glassBackground,
                      borderColor: colors.glassBorder,
                    },
                  ]}
                >
                  <View style={styles.infoRow}>
                    <Info size={14} color={colors.textMuted} />
                    <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
                      Path: {song.filePath}
                    </Text>
                  </View>
                  {song.size ? (
                    <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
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
    paddingBottom: 16,
    borderBottomWidth: 1,
    marginBottom: 8,
  },
  songInfo: {
    flex: 1,
    marginRight: 12,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
  },
  artist: {
    fontSize: 13,
    marginTop: 2,
  },
  closeBtn: {
    padding: 8,
    borderRadius: 16,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 6,
    borderBottomWidth: 1,
    borderRadius: 12,
  },
  optionText: {
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 16,
  },
  infoBox: {
    marginTop: 16,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  infoLabel: {
    fontSize: 11,
    marginLeft: 6,
    flexShrink: 1,
  },
});

export default SongOptionsModal;
