import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  StatusBar,
} from 'react-native';
import { Trash2, Music, X } from 'lucide-react-native';
import { colors } from '../../theme/colors';
import { useAppDispatch, useAppSelector } from '../../store';
import { Song } from '../../types';
import audioService from '../../features/audio/audioService';
import {
  removeFromQueueAction,
  setCurrentSong,
  setIsPlaying,
} from '../../store/slices/playerSlice';
import Header from '../../components/common/Header';
import SongItemCard from '../../components/cards/SongItemCard';
import EmptyState from '../../components/common/EmptyState';

export const QueueScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const queue = useAppSelector(state => state.player.queue);
  const currentSong = useAppSelector(state => state.player.currentSong);
  const isPlaying = useAppSelector(state => state.player.isPlaying);

  const handlePlayFromQueue = async (song: Song, index: number) => {
    dispatch(setCurrentSong(song));
    dispatch(setIsPlaying(true));
    await audioService.playSong(song, queue);
  };

  const handleRemoveTrack = async (index: number) => {
    await audioService.removeFromQueue(index);
    dispatch(removeFromQueueAction(index));
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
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
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => handleRemoveTrack(index)}
                  style={styles.removeBtn}
                >
                  <X size={18} color={colors.textMuted} />
                </TouchableOpacity>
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
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    paddingBottom: 40,
    paddingTop: 8,
  },
  queueItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 16,
  },
  songCardWrapper: {
    flex: 1,
  },
  removeBtn: {
    padding: 8,
  },
});

export default QueueScreen;

