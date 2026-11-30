import React from 'react';
import { View, Text, StyleSheet, ScrollView, Share } from 'react-native';
import {
  PlayCircle,
  ListPlus,
  Heart,
  FolderPlus,
  Disc3,
  Mic2,
  Share2,
  X,
} from 'lucide-react-native';
import { Song } from '../../types';
import { useTheme } from '../../theme/useTheme';
import { radii, spacing, typography } from '../../theme/tokens';
import GlassBottomSheet from './GlassBottomSheet';
import IconGlassButton from '../common/IconGlassButton';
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
  if (!song) {
    return null;
  }

  const options = [
    {
      label: 'Play Next',
      icon: <PlayCircle size={20} color={colors.accent} />,
      onPress: () => {
        onPlayNext();
        onClose();
      },
    },
    {
      label: 'Add to Playing Queue',
      icon: <ListPlus size={20} color={colors.textPrimary} />,
      onPress: () => {
        onAddToQueue();
        onClose();
      },
    },
    {
      label: 'Add to Playlist',
      icon: <FolderPlus size={20} color={colors.textPrimary} />,
      onPress: () => {
        onClose();
        onAddToPlaylist();
      },
    },
    {
      label: song.isFavorite ? 'Remove from Favorites' : 'Add to Favorites',
      icon: (
        <Heart
          size={20}
          color={song.isFavorite ? colors.accent : colors.textPrimary}
          fill={song.isFavorite ? colors.accent : 'transparent'}
        />
      ),
      onPress: () => {
        onToggleFavorite();
        onClose();
      },
    },
    ...(onGoToAlbum
      ? [
          {
            label: 'Go to Album',
            icon: <Disc3 size={20} color={colors.textPrimary} />,
            onPress: () => {
              onClose();
              onGoToAlbum();
            },
          },
        ]
      : []),
    ...(onGoToArtist
      ? [
          {
            label: 'Go to Artist',
            icon: <Mic2 size={20} color={colors.textPrimary} />,
            onPress: () => {
              onClose();
              onGoToArtist();
            },
          },
        ]
      : []),
    {
      label: 'Share Track Info',
      icon: <Share2 size={20} color={colors.textPrimary} />,
      onPress: async () => {
        onClose();
        try {
          await Share.share({
            message: `${song.title} — ${song.artist}${song.album ? ` (${song.album})` : ''}`,
          });
        } catch (_e) {}
      },
    },
  ];

  return (
    <GlassBottomSheet visible={visible} onClose={onClose}>
      <View style={[styles.header, { borderBottomColor: colors.divider }]}>
        <View style={styles.songInfo}>
          <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
            {song.title}
          </Text>
          <Text style={[styles.artist, { color: colors.textSecondary }]} numberOfLines={1}>
            {song.artist} • {song.album}
          </Text>
        </View>
        <IconGlassButton
          onPress={onClose}
          accessibilityLabel="Close options"
          icon={<X size={20} color={colors.textPrimary} />}
        />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {options.map(item => (
          <WaterButton
            key={item.label}
            onPress={item.onPress}
            style={styles.optionItem}
          >
            {item.icon}
            <Text style={[styles.optionText, { color: colors.textPrimary }]}>
              {item.label}
            </Text>
          </WaterButton>
        ))}
      </ScrollView>
    </GlassBottomSheet>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    marginBottom: spacing.sm,
  },
  songInfo: {
    flex: 1,
    marginRight: spacing.sm,
  },
  title: {
    ...typography.headline,
  },
  artist: {
    ...typography.caption,
    marginTop: 2,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.md,
    gap: spacing.cardGap,
  },
  optionText: {
    ...typography.bodySemibold,
  },
});

export default SongOptionsModal;
