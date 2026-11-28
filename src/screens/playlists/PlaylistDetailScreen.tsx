import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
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
import ArtworkBackground from '../../components/common/ArtworkBackground';
import WaterButton from '../../components/common/WaterButton';
import GlassCard from '../../components/common/GlassCard';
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

  const totalMinutes = useMemo(() => {
    const totalSecs = playlistSongs.reduce((sum, s) => sum + (s.duration || 0), 0);
    return Math.max(1, Math.round(totalSecs / 60));
  }, [playlistSongs]);

  const coverArt = playlistSongs.find(s => s.artworkUri)?.artworkUri;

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
    <ArtworkBackground artworkUri={coverArt} style={styles.container}>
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
                styles.artworkBox,
                {
                  backgroundColor: colors.primaryGlow,
                  borderColor: colors.glassBorder,
                },
              ]}
            >
              {coverArt ? (
                <Image
                  source={{ uri: coverArt }}
                  style={styles.artwork}
                  resizeMode="contain"
                />
              ) : (
                <ListMusic size={56} color={colors.primaryLight} />
              )}
            </View>

            <Text style={[styles.playlistName, { color: colors.textPrimary }]}>{name}</Text>
            <Text style={[styles.meta, { color: colors.textSecondary }]}>
              {playlistSongs.length} {playlistSongs.length === 1 ? 'song' : 'songs'}
              {playlistSongs.length > 0 ? ` • ${totalMinutes} min` : ''}
            </Text>

            {playlistSongs.length > 0 && (
              <GlassCard style={styles.floatingBar}>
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
              </GlassCard>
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
    </ArtworkBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  deleteBtn: {
    padding: 9,
    borderRadius: 20,
    backgroundColor: 'rgba(250, 45, 85, 0.14)',
    borderWidth: 1,
  },
  headerComponent: {
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  artworkBox: {
    width: 170,
    height: 170,
    borderRadius: 28,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    marginBottom: 16,
  },
  artwork: {
    width: '100%',
    height: '100%',
  },
  playlistName: {
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
  },
  meta: {
    fontSize: 13,
    marginTop: 4,
    fontWeight: '600',
  },
  floatingBar: {
    flexDirection: 'row',
    marginTop: 18,
    padding: 8,
    borderRadius: 28,
    gap: 10,
  },
  playButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 26,
    paddingVertical: 11,
    borderRadius: 22,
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
    borderRadius: 22,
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
