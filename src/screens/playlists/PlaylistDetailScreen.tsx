import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
} from 'react-native';
import { Play, Shuffle, ListMusic, Trash2 } from 'lucide-react-native';
import { useTheme } from '../../theme/useTheme';
import { Song } from '../../types';
import databaseService from '../../database/databaseService';
import audioService from '../../features/audio/audioService';
import { useAppDispatch, useAppSelector } from '../../store';
import { setCurrentSong, setIsPlaying, setQueue, setShuffle } from '../../store/slices/playerSlice';
import { toggleSongFavoriteInState } from '../../store/slices/librarySlice';
import { removePlaylist } from '../../store/slices/playlistSlice';
import GlassBackground from '../../components/common/GlassBackground';
import WaterButton from '../../components/common/WaterButton';
import Header from '../../components/common/Header';
import SongItemCard from '../../components/cards/SongItemCard';
import EmptyState from '../../components/common/EmptyState';
import SongOptionsModal from '../../components/modals/SongOptionsModal';

export const PlaylistDetailScreen = ({ route, navigation }: any) => {
  const { playlistId, name } = route.params;
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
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
    if (playlistSongs.length === 0) {return;}
    const randomIndex = Math.floor(Math.random() * playlistSongs.length);
    await audioService.setShuffleEnabled(true);
    dispatch(setShuffle(true));
    await handlePlaySong(playlistSongs[randomIndex]);
  };

  const handleDeletePlaylist = async () => {
    await databaseService.deletePlaylist(playlistId);
    dispatch(removePlaylist(playlistId));
    navigation.goBack();
  };

  return (
    <GlassBackground style={styles.container}>
      <Header
        title=""
        showBack
        onBack={() => navigation.goBack()}
        rightAction={
          <WaterButton
            onPress={handleDeletePlaylist}
            style={[styles.deleteBtn, { borderColor: colors.glassBorder }]}
          >
            <Trash2 size={20} color={colors.accentRose} />
          </WaterButton>
        }
      />

      <FlatList
        data={playlistSongs}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.headerComponent}>
            <View
              style={[
                styles.iconCircle,
                {
                  backgroundColor: colors.primaryGlow,
                  borderColor: colors.glassBorder,
                },
              ]}
            >
              <ListMusic size={48} color={colors.primaryLight} />
            </View>

            <Text style={[styles.playlistName, { color: colors.textPrimary }]}>{name}</Text>
            <Text style={[styles.meta, { color: colors.secondary }]}>
              {playlistSongs.length} {playlistSongs.length === 1 ? 'song' : 'songs'}
            </Text>

            {playlistSongs.length > 0 && (
              <View style={styles.buttonRow}>
                <WaterButton
                  onPress={() => handlePlaySong(playlistSongs[0])}
                  rippleColor="rgba(255, 255, 255, 0.45)"
                  style={[styles.playButton, { backgroundColor: colors.primary }]}
                >
                  <Play size={18} color="#FFFFFF" fill="#FFFFFF" />
                  <Text style={styles.playText}>Play</Text>
                </WaterButton>

                <WaterButton
                  onPress={handleShuffle}
                  style={[
                    styles.shuffleButton,
                    {
                      backgroundColor: colors.glassBackground,
                      borderColor: colors.glassBorder,
                    },
                  ]}
                >
                  <Shuffle size={18} color={colors.textPrimary} />
                  <Text style={[styles.shuffleText, { color: colors.textPrimary }]}>Shuffle</Text>
                </WaterButton>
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
    </GlassBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  deleteBtn: {
    padding: 9,
    borderRadius: 20,
    backgroundColor: 'rgba(244, 63, 94, 0.14)',
    borderWidth: 1,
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
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    marginBottom: 16,
  },
  playlistName: {
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },
  meta: {
    fontSize: 13,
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
    paddingHorizontal: 24,
    paddingVertical: 11,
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
    paddingHorizontal: 24,
    paddingVertical: 11,
    borderRadius: 24,
    borderWidth: 1,
  },
  shuffleText: {
    fontSize: 14,
    fontWeight: '700',
    marginLeft: 6,
  },
  listContent: {
    paddingBottom: 120,
  },
});

export default PlaylistDetailScreen;
