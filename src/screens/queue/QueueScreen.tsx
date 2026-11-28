import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
} from 'react-native';
import { Music, X, ChevronUp, ChevronDown, Trash2 } from 'lucide-react-native';
import { useTheme } from '../../theme/useTheme';
import { useAppDispatch, useAppSelector } from '../../store';
import { Song } from '../../types';
import audioService from '../../features/audio/audioService';
import {
  removeFromQueueAction,
  moveInQueueAction,
  clearQueueAction,
  setCurrentSong,
  setIsPlaying,
} from '../../store/slices/playerSlice';
import ArtworkBackground from '../../components/common/ArtworkBackground';
import WaterButton from '../../components/common/WaterButton';
import GlassCard from '../../components/common/GlassCard';
import Header from '../../components/common/Header';
import SongItemCard from '../../components/cards/SongItemCard';
import EmptyState from '../../components/common/EmptyState';

export const QueueScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const queue = useAppSelector(state => state.player.queue);
  const currentSong = useAppSelector(state => state.player.currentSong);
  const isPlaying = useAppSelector(state => state.player.isPlaying);

  const handlePlayFromQueue = async (song: Song, _index: number) => {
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

  return (
    <ArtworkBackground artworkUri={currentSong?.artworkUri} style={styles.container}>
      <Header
        title="Up Next"
        subtitle={`${queue.length} songs in queue`}
        showBack
        onBack={() => navigation.goBack()}
        rightAction={
          queue.length > 1 ? (
            <WaterButton
              onPress={handleClearUpcoming}
              style={[
                styles.clearBtn,
                {
                  backgroundColor: colors.glassBackground,
                  borderColor: colors.glassBorder,
                },
              ]}
            >
              <Trash2 size={15} color={colors.accentRose} />
              <Text style={[styles.clearText, { color: colors.accentRose }]}>Clear</Text>
            </WaterButton>
          ) : undefined
        }
      />

      <FlatList
        data={queue}
        keyExtractor={(item, index) => `${item.id}_${index}`}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          currentSong ? (
            <GlassCard style={styles.nowPlayingBanner}>
              <Text style={[styles.nowPlayingLabel, { color: colors.primary }]}>
                NOW PLAYING
              </Text>
              <Text style={[styles.nowPlayingTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                {currentSong.title}
              </Text>
              <Text style={[styles.nowPlayingArtist, { color: colors.textSecondary }]} numberOfLines={1}>
                {currentSong.artist}
              </Text>
            </GlassCard>
          ) : null
        }
        renderItem={({ item, index }) => {
          const isCurrent = currentSong?.id === item.id;
          return (
            <View style={styles.queueItemRow}>
              <View style={styles.songCardWrapper}>
                <SongItemCard
                  song={item}
                  isActive={isCurrent}
                  isPlaying={isPlaying}
                  onPress={() => handlePlayFromQueue(item, index)}
                />
              </View>
              {!isCurrent && (
                <View style={styles.rowActions}>
                  {index > 0 && (
                    <WaterButton
                      onPress={() => handleMoveTrack(index, index - 1)}
                      style={[
                        styles.ctrlBtn,
                        {
                          backgroundColor: colors.glassBackground,
                          borderColor: colors.glassBorder,
                        },
                      ]}
                    >
                      <ChevronUp size={16} color={colors.textSecondary} />
                    </WaterButton>
                  )}
                  {index < queue.length - 1 && (
                    <WaterButton
                      onPress={() => handleMoveTrack(index, index + 1)}
                      style={[
                        styles.ctrlBtn,
                        {
                          backgroundColor: colors.glassBackground,
                          borderColor: colors.glassBorder,
                        },
                      ]}
                    >
                      <ChevronDown size={16} color={colors.textSecondary} />
                    </WaterButton>
                  )}
                  <WaterButton
                    onPress={() => handleRemoveTrack(index)}
                    style={[
                      styles.ctrlBtn,
                      {
                        backgroundColor: colors.glassBackground,
                        borderColor: colors.glassBorder,
                      },
                    ]}
                  >
                    <X size={16} color={colors.textMuted} />
                  </WaterButton>
                </View>
              )}
            </View>
          );
        }}
        ListEmptyComponent={
          <EmptyState
            icon={<Music size={42} color={colors.textMuted} />}
            title="Queue is Empty"
            subtitle="Start playing songs from your library to fill up the queue."
          />
        }
      />
    </ArtworkBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1,
    gap: 5,
  },
  clearText: {
    fontSize: 12,
    fontWeight: '700',
  },
  listContent: {
    paddingBottom: 40,
    paddingTop: 8,
  },
  nowPlayingBanner: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 14,
    borderRadius: 22,
  },
  nowPlayingLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 4,
  },
  nowPlayingTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  nowPlayingArtist: {
    fontSize: 13,
    marginTop: 2,
  },
  queueItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 12,
  },
  songCardWrapper: {
    flex: 1,
  },
  rowActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ctrlBtn: {
    padding: 7,
    borderRadius: 14,
    borderWidth: 1,
  },
});

export default QueueScreen;
