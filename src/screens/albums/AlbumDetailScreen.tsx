import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { Play, Shuffle, Disc3 } from 'lucide-react-native';
import { colors } from '../../theme/colors';
import { Song, Album } from '../../types';
import databaseService from '../../database/databaseService';
import audioService from '../../features/audio/audioService';
import { useAppDispatch, useAppSelector } from '../../store';
import { setCurrentSong, setIsPlaying, setQueue } from '../../store/slices/playerSlice';
import { toggleSongFavoriteInState } from '../../store/slices/librarySlice';
import Header from '../../components/common/Header';
import SongItemCard from '../../components/cards/SongItemCard';
import SongOptionsModal from '../../components/modals/SongOptionsModal';
import AddToPlaylistModal from '../../components/modals/AddToPlaylistModal';

export const AlbumDetailScreen = ({ route, navigation }: any) => {
  const { title } = route.params;
  const dispatch = useAppDispatch();
  const currentSong = useAppSelector(state => state.player.currentSong);
  const isPlaying = useAppSelector(state => state.player.isPlaying);
  const playlists = useAppSelector(state => state.playlists.playlists);

  const [albumSongs, setAlbumSongs] = useState<Song[]>([]);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [optionsModalVisible, setOptionsModalVisible] = useState(false);
  const [addToPlaylistModalVisible, setAddToPlaylistModalVisible] = useState(false);

  useEffect(() => {
    const load = async () => {
      const list = await databaseService.getSongsByAlbum(title);
      setAlbumSongs(list);
    };
    load();
  }, [title]);

  const handlePlaySong = async (song: Song) => {
    dispatch(setCurrentSong(song));
    dispatch(setIsPlaying(true));
    dispatch(setQueue({ songs: albumSongs, startIndex: albumSongs.findIndex(s => s.id === song.id) }));
    await audioService.playSong(song, albumSongs);
  };

  const handleShuffle = async () => {
    if (albumSongs.length === 0) return;
    const randomIndex = Math.floor(Math.random() * albumSongs.length);
    await audioService.toggleShuffle();
    await handlePlaySong(albumSongs[randomIndex]);
  };

  const handleToggleFavorite = async (song: Song) => {
    await databaseService.toggleFavorite(song.id);
    dispatch(toggleSongFavoriteInState(song.id));
  };

  const firstArtwork = albumSongs.find(s => s.artworkUri)?.artworkUri;
  const artistName = albumSongs[0]?.artist || 'Unknown Artist';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <Header
        title=""
        showBack
        onBack={() => navigation.goBack()}
      />

      <FlatList
        data={albumSongs}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.headerComponent}>
            <View style={styles.artworkContainer}>
              {firstArtwork ? (
                <Image source={{ uri: firstArtwork }} style={styles.artwork} />
              ) : (
                <View style={styles.placeholderArtwork}>
                  <Disc3 size={60} color={colors.primaryLight} />
                </View>
              )}
            </View>

            <Text style={styles.albumTitle}>{title}</Text>
            <Text style={styles.albumArtist}>{artistName}</Text>
            <Text style={styles.albumMeta}>
              {albumSongs.length} {albumSongs.length === 1 ? 'song' : 'songs'}
            </Text>

            <View style={styles.buttonRow}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => albumSongs.length > 0 && handlePlaySong(albumSongs[0])}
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
          </View>
        }
        renderItem={({ item }) => (
          <SongItemCard
            song={item}
            isActive={currentSong?.id === item.id}
            isPlaying={isPlaying}
            onPress={() => handlePlaySong(item)}
            onFavoritePress={() => handleToggleFavorite(item)}
            onOptionsPress={() => {
              setSelectedSong(item);
              setOptionsModalVisible(true);
            }}
          />
        )}
      />

      <SongOptionsModal
        visible={optionsModalVisible}
        song={selectedSong}
        onClose={() => setOptionsModalVisible(false)}
        onPlayNext={() => selectedSong && audioService.playNext(selectedSong)}
        onAddToQueue={() => selectedSong && audioService.addToQueue(selectedSong)}
        onAddToPlaylist={() => setAddToPlaylistModalVisible(true)}
        onToggleFavorite={() => selectedSong && handleToggleFavorite(selectedSong)}
      />

      <AddToPlaylistModal
        visible={addToPlaylistModalVisible}
        song={selectedSong}
        playlists={playlists}
        onClose={() => setAddToPlaylistModalVisible(false)}
        onSelectPlaylist={async playlistId => {
          if (selectedSong) {
            await databaseService.addSongToPlaylist(playlistId, selectedSong.id);
          }
        }}
        onCreateNewPlaylist={() => {}}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerComponent: {
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  artworkContainer: {
    width: 180,
    height: 180,
    borderRadius: 20,
    backgroundColor: colors.surfaceElevated,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
    marginBottom: 16,
  },
  artwork: {
    width: '100%',
    height: '100%',
  },
  placeholderArtwork: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  albumTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  albumArtist: {
    fontSize: 15,
    color: colors.secondary,
    marginTop: 4,
  },
  albumMeta: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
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

export default AlbumDetailScreen;

