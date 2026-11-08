import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { Play, Shuffle, ListMusic, Trash2 } from 'lucide-react-native';
import { colors } from '../../theme/colors';
import { Song } from '../../types';
import databaseService from '../../database/databaseService';
import audioService from '../../features/audio/audioService';
import { useAppDispatch, useAppSelector } from '../../store';
import { setCurrentSong, setIsPlaying, setQueue } from '../../store/slices/playerSlice';
import { toggleSongFavoriteInState } from '../../store/slices/librarySlice';
import { removePlaylist } from '../../store/slices/playlistSlice';
import Header from '../../components/common/Header';
import SongItemCard from '../../components/cards/SongItemCard';
import EmptyState from '../../components/common/EmptyState';
import SongOptionsModal from '../../components/modals/SongOptionsModal';

export const PlaylistDetailScreen = ({ route, navigation }: any) => {
  const { playlistId, name } = route.params;
  const dispatch = useAppDispatch();
  const currentSong = useAppSelector(state => state.player.currentSong);
  const isPlaying = useAppSelector(state => state.player.isPlaying);

  const [playlistSongs, setPlaylistSongs] = useState<Song[]>([]);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [optionsModalVisible, setOptionsModalVisible] = useState(false);

  useEffect(() => {
    const load = async () => {
      const list = await databaseService.getPlaylistSongs(playlistId);
      setPlaylistSongs(list);
    };
    load();
  }, [playlistId]);

  const handlePlaySong = async (song: Song) => {
    dispatch(setCurrentSong(song));
    dispatch(setIsPlaying(true));
    dispatch(setQueue({ songs: playlistSongs, startIndex: playlistSongs.findIndex(s => s.id === song.id) }));
    await audioService.playSong(song, playlistSongs);
  };

  const handleShuffle = async () => {
    if (playlistSongs.length === 0) return;
    const randomIndex = Math.floor(Math.random() * playlistSongs.length);
    await audioService.toggleShuffle();
    await handlePlaySong(playlistSongs[randomIndex]);
  };

  const handleDeletePlaylist = async () => {
    await databaseService.deletePlaylist(playlistId);
    dispatch(removePlaylist(playlistId));
    navigation.goBack();
  };

  const handleRemoveSong = async (songId: string) => {
    await databaseService.removeSongFromPlaylist(playlistId, songId);
    setPlaylistSongs(prev => prev.filter(s => s.id !== songId));
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <Header
        title=""
        showBack
        onBack={() => navigation.goBack()}
        rightAction={
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleDeletePlaylist}
            style={styles.deleteBtn}
          >
            <Trash2 size={20} color={colors.accentRose} />
          </TouchableOpacity>
        }
      />

      <FlatList
        data={playlistSongs}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.headerComponent}>
            <View style={styles.iconCircle}>
              <ListMusic size={48} color={colors.primaryLight} />
            </View>

            <Text style={styles.playlistName}>{name}</Text>
            <Text style={styles.meta}>
              {playlistSongs.length} {playlistSongs.length === 1 ? 'song' : 'songs'}
            </Text>

            {playlistSongs.length > 0 && (
              <View style={styles.buttonRow}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => handlePlaySong(playlistSongs[0])}
                  style={styles.playButton}
                >
                  <Play size={18} color="#FFFFFF" fill="#FFFFFF" />
                  <Text style={styles.playText}>Play</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={handleShuffle}
                  style={styles.shuffleButton}
                >
                  <Shuffle size={18} color={colors.textPrimary} />
                  <Text style={styles.shuffleText}>Shuffle</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <SongItemCard
            song={item}
            isActive={currentSong?.id === item.id}
            isPlaying={isPlaying}
            onPress={() => handlePlaySong(item)}
            onFavoritePress={async () => {
              await databaseService.toggleFavorite(item.id);
              dispatch(toggleSongFavoriteInState(item.id));
            }}
            onOptionsPress={() => {
              setSelectedSong(item);
              setOptionsModalVisible(true);
            }}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon={<ListMusic size={42} color={colors.textMuted} />}
            title="Playlist is Empty"
            subtitle="Add songs to this playlist from the library or player options menu."
          />
        }
      />

      <SongOptionsModal
        visible={optionsModalVisible}
        song={selectedSong}
        onClose={() => setOptionsModalVisible(false)}
        onPlayNext={() => selectedSong && audioService.playNext(selectedSong)}
        onAddToQueue={() => selectedSong && audioService.addToQueue(selectedSong)}
        onAddToPlaylist={() => {}}
        onToggleFavorite={async () => {
          if (selectedSong) {
            await databaseService.toggleFavorite(selectedSong.id);
            dispatch(toggleSongFavoriteInState(selectedSong.id));
          }
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  deleteBtn: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(244, 63, 94, 0.1)',
  },
  headerComponent: {
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  iconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(139, 92, 246, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
  },
  playlistName: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  meta: {
    fontSize: 13,
    color: colors.secondary,
    marginTop: 4,
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: 18,
    gap: 12,
  },
  playButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 24,
  },
  playText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
    marginLeft: 6,
  },
  shuffleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.border,
  },
  shuffleText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    marginLeft: 6,
  },
  listContent: {
    paddingBottom: 110,
  },
});

export default PlaylistDetailScreen;

