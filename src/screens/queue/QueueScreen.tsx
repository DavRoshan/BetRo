import React from 'react';
import {
  View,
  StyleSheet,
  FlatList,
} from 'react-native';
import { Music, X } from 'lucide-react-native';
import { useTheme } from '../../theme/useTheme';
import { useAppDispatch, useAppSelector } from '../../store';
import { Song } from '../../types';
import audioService from '../../features/audio/audioService';
import {
  removeFromQueueAction,
  setCurrentSong,
  setIsPlaying,
} from '../../store/slices/playerSlice';
import GlassBackground from '../../components/common/GlassBackground';
import WaterButton from '../../components/common/WaterButton';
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

  return (
    <GlassBackground style={styles.container}>
      <Header
        title="Playing Queue"
        subtitle={`${queue.length} songs in queue`}
        showBack
        onBack={() => navigation.goBack()}
      />

      <FlatList
        data={queue}
        keyExtractor={(item, index) => `${item.id}_${index}`}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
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
                <WaterButton
                  onPress={() => handleRemoveTrack(index)}
                  style={[
                    styles.removeBtn,
                    {
                      backgroundColor: colors.glassBackground,
                      borderColor: colors.glassBorder,
                    },
                  ]}
                >
                  <X size={18} color={colors.textMuted} />
                </WaterButton>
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
    </GlassBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 40,
    paddingTop: 8,
  },
  queueItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 14,
  },
  songCardWrapper: {
    flex: 1,
  },
  removeBtn: {
    padding: 8,
    borderRadius: 16,
    borderWidth: 1,
  },
});

export default QueueScreen;
