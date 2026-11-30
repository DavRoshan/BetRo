import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import {
  Music,
  X,
  ChevronUp,
  Trash2,
  Shuffle,
  Repeat,
  Repeat1,
  GripVertical,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/useTheme';
import { radii, shadows, spacing, typography } from '../../theme/tokens';
import { useAppDispatch, useAppSelector } from '../../store';
import { Song } from '../../types';
import audioService from '../../features/audio/audioService';
import {
  removeFromQueueAction,
  moveInQueueAction,
  clearQueueAction,
  setCurrentSong,
  setIsPlaying,
  setShuffle,
  setRepeatModeAction,
} from '../../store/slices/playerSlice';
import ArtworkBackground from '../../components/common/ArtworkBackground';
import IconGlassButton from '../../components/common/IconGlassButton';
import GlassButton from '../../components/common/GlassButton';
import PrimaryButton from '../../components/common/PrimaryButton';
import GlassModal from '../../components/modals/GlassModal';
import SongItemCard from '../../components/cards/SongItemCard';
import EmptyState from '../../components/common/EmptyState';

export const QueueScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const { colors, reduceTransparency } = useTheme();
  const insets = useSafeAreaInsets();
  const queue = useAppSelector(state => state.player.queue);
  const currentSong = useAppSelector(state => state.player.currentSong);
  const isPlaying = useAppSelector(state => state.player.isPlaying);
  const isShuffle = useAppSelector(state => state.player.shuffle);
  const repeatMode = useAppSelector(state => state.player.repeatMode);
  const [confirmClearVisible, setConfirmClearVisible] = useState(false);

  const handlePlayFromQueue = async (song: Song) => {
    dispatch(setCurrentSong(song));
    dispatch(setIsPlaying(true));
    await audioService.playSong(song, queue);
  };

  const handleRemoveTrack = async (index: number) => {
    await audioService.removeFromQueue(index);
    dispatch(removeFromQueueAction(index));
  };

  const handleMoveTrack = async (fromIndex: number, toIndex: number) => {
    await audioService.moveInQueue(fromIndex, toIndex);
    dispatch(moveInQueueAction({ fromIndex, toIndex }));
  };

  const handleClearUpcoming = async () => {
    await audioService.clearUpcomingQueue();
    dispatch(clearQueueAction());
  };

  const handleToggleShuffle = async () => {
    const next = await audioService.toggleShuffle();
    dispatch(setShuffle(next));
  };

  const handleCycleRepeat = async () => {
    const modes: ('off' | 'all' | 'one')[] = ['off', 'all', 'one'];
    const next = modes[(modes.indexOf(repeatMode) + 1) % modes.length];
    await audioService.setRepeatMode(next);
    dispatch(setRepeatModeAction(next));
  };

  return (
    <ArtworkBackground artworkUri={currentSong?.artworkUri} style={styles.container}>
      <View
        style={[
          styles.sheet,
          shadows.glass,
          {
            marginTop: insets.top + spacing.sm,
            paddingBottom: insets.bottom + spacing.md,
            backgroundColor: reduceTransparency
              ? colors.backgroundElevated
              : colors.glassFill,
            borderTopColor: colors.glassBorderLight,
            borderLeftColor: colors.glassBorderLight,
            borderRightColor: colors.glassBorderDim,
            borderBottomColor: colors.glassBorderDim,
          },
        ]}
      >
        <View style={styles.handleWrap}>
          <View style={[styles.handle, { backgroundColor: colors.textTertiary }]} />
        </View>

        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Up Next</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {queue.length} {queue.length === 1 ? 'track' : 'tracks'}
            </Text>
          </View>
          <View style={styles.headerActions}>
            <IconGlassButton
              onPress={handleToggleShuffle}
              active={isShuffle}
              accessibilityLabel="Shuffle queue"
              icon={
                <Shuffle
                  size={18}
                  color={isShuffle ? colors.accent : colors.textPrimary}
                />
              }
            />
            <IconGlassButton
              onPress={handleCycleRepeat}
              active={repeatMode !== 'off'}
              accessibilityLabel="Repeat mode"
              icon={
                repeatMode === 'one' ? (
                  <Repeat1 size={18} color={colors.accent} />
                ) : (
                  <Repeat
                    size={18}
                    color={repeatMode === 'all' ? colors.accent : colors.textPrimary}
                  />
                )
              }
            />
            {queue.length > 1 && (
              <GlassButton onPress={() => setConfirmClearVisible(true)} style={styles.clearBtn}>
                <Trash2 size={16} color={colors.accent} />
                <Text style={[styles.clearText, { color: colors.accent }]}>Clear</Text>
              </GlassButton>
            )}
            <IconGlassButton
              onPress={() => navigation.goBack()}
              accessibilityLabel="Close queue"
              icon={<X size={20} color={colors.textPrimary} />}
            />
          </View>
        </View>

        <FlatList
          data={queue}
          keyExtractor={(item, index) => `${item.id}_${index}`}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            currentSong ? (
              <View style={styles.nowPlayingWrap}>
                <Text style={[styles.sectionEyebrow, { color: colors.accent }]}>
                  NOW PLAYING
                </Text>
                <SongItemCard
                  song={currentSong}
                  isActive
                  isPlaying={isPlaying}
                  onPress={() => {}}
                />
                <Text style={[styles.sectionEyebrow, { color: colors.textSecondary }]}>
                  UP NEXT
                </Text>
              </View>
            ) : null
          }
          renderItem={({ item, index }) => {
            const isCurrent = currentSong?.id === item.id;
            if (isCurrent) {
              return null;
            }
            return (
              <View style={styles.queueRow}>
                <View style={styles.gripWrap}>
                  <GripVertical size={18} color={colors.textTertiary} />
                </View>
                <View style={styles.songWrap}>
                  <SongItemCard
                    song={item}
                    isActive={false}
                    isPlaying={false}
                    onPress={() => handlePlayFromQueue(item)}
                  />
                </View>
                <View style={styles.rowActions}>
                  {index > 0 && (
                    <IconGlassButton
                      onPress={() => handleMoveTrack(index, index - 1)}
                      accessibilityLabel="Move up"
                      icon={<ChevronUp size={16} color={colors.textSecondary} />}
                    />
                  )}
                  <IconGlassButton
                    onPress={() => handleRemoveTrack(index)}
                    accessibilityLabel="Remove from queue"
                    icon={<X size={16} color={colors.textSecondary} />}
                  />
                </View>
              </View>
            );
          }}
          ListEmptyComponent={
            <EmptyState
              icon={<Music size={36} color={colors.textSecondary} />}
              title="Queue is Empty"
              subtitle="Play songs from your library to build the queue."
            />
          }
        />
      </View>

      <GlassModal
        visible={confirmClearVisible}
        onClose={() => setConfirmClearVisible(false)}
      >
        <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
          Clear Up Next?
        </Text>
        <Text style={[styles.modalSub, { color: colors.textSecondary }]}>
          This will remove all upcoming songs from the queue while keeping the current track playing.
        </Text>
        <View style={styles.modalActions}>
          <GlassButton
            onPress={() => setConfirmClearVisible(false)}
            style={styles.modalBtn}
          >
            <Text style={[styles.modalBtnText, { color: colors.textPrimary }]}>Cancel</Text>
          </GlassButton>
          <PrimaryButton
            title="Clear"
            onPress={async () => {
              setConfirmClearVisible(false);
              await handleClearUpcoming();
            }}
            style={styles.modalBtn}
          />
        </View>
      </GlassModal>
    </ArtworkBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  sheet: {
    flex: 1,
    borderTopLeftRadius: radii.sheetTop,
    borderTopRightRadius: radii.sheetTop,
    borderWidth: 1,
    paddingTop: spacing.sm + 4,
  },
  handleWrap: {
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: radii.pill,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: spacing.md,
  },
  headerLeft: {
    flex: 1,
  },
  title: {
    ...typography.title,
  },
  subtitle: {
    ...typography.caption,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  clearBtn: {
    paddingHorizontal: spacing.md,
  },
  clearText: {
    ...typography.bodySemibold,
  },
  nowPlayingWrap: {
    marginBottom: spacing.sm,
  },
  sectionEyebrow: {
    ...typography.caption,
    fontWeight: '700',
    letterSpacing: 0.8,
    paddingHorizontal: spacing.screenPadding,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  queueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: spacing.screenPadding,
  },
  gripWrap: {
    paddingLeft: spacing.screenPadding,
  },
  songWrap: {
    flex: 1,
  },
  rowActions: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  modalTitle: {
    ...typography.title,
    marginBottom: spacing.xs,
  },
  modalSub: {
    ...typography.body,
    marginBottom: spacing.lg,
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.cardGap,
  },
  modalBtn: {
    flex: 1,
  },
  modalBtnText: {
    ...typography.bodySemibold,
  },
});

export default QueueScreen;
