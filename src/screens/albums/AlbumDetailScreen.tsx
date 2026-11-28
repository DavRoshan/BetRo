import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
} from 'react-native';
import { Play, Shuffle, Disc3 } from 'lucide-react-native';
import { useTheme } from '../../theme/useTheme';
import { Song } from '../../types';
import databaseService from '../../database/databaseService';
import audioService from '../../features/audio/audioService';
import { useAppDispatch, useAppSelector } from '../../store';
import { setCurrentSong, setIsPlaying, setQueue, setShuffle } from '../../store/slices/playerSlice';
import { toggleSongFavoriteInState } from '../../store/slices/librarySlice';
import ArtworkBackground from '../../components/common/ArtworkBackground';
import WaterButton from '../../components/common/WaterButton';
import Header from '../../components/common/Header';
import SongItemCard from '../../components/cards/SongItemCard';
import SongOptionsModal from '../../components/modals/SongOptionsModal';
import AddToPlaylistModal from '../../components/modals/AddToPlaylistModal';

export const AlbumDetailScreen = ({ route, navigation }: any) => {
  const { title } = route.params;
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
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
    if (albumSongs.length === 0) {return;}
    const randomIndex = Math.floor(Math.random() * albumSongs.length);
    await audioService.setShuffleEnabled(true);
    dispatch(setShuffle(true));
    await handlePlaySong(albumSongs[randomIndex]);
  };

  const handleToggleFavorite = async (song: Song) => {
    await databaseService.toggleFavorite(song.id);
    dispatch(toggleSongFavoriteInState(song.id));
  };

  const firstArtwork = albumSongs.find(s => s.artworkUri)?.artworkUri;
  const artistName = albumSongs[0]?.artist || 'Unknown Artist';

  return (
    <ArtworkBackground artworkUri={firstArtwork} style={styles.container}>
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
            <View
              style={[
                styles.artworkContainer,
                {
                  backgroundColor: colors.glassBackground,
                  borderColor: colors.glassBorder,
                  shadowColor: colors.primary,
                },
              ]}
            >
              {firstArtwork ? (
                <Image
                  source={{ uri: firstArtwork }}
                  style={styles.artwork}
                  resizeMode="contain"
                />
              ) : (
                <View style={styles.placeholderArtwork}>
                  <Disc3 size={60} color={colors.primaryLight} />
                </View>
              )}
            </View>

            <Text style={[styles.albumTitle, { color: colors.textPrimary }]}>{title}</Text>
            <Text style={[styles.albumArtist, { color: colors.secondary }]}>{artistName}</Text>
            <Text style={[styles.albumMeta, { color: colors.textMuted }]}>
              {albumSongs.length} {albumSongs.length === 1 ? 'song' : 'songs'}
            </Text>

            <View style={styles.buttonRow}>
              <WaterButton
                onPress={() => albumSongs.length > 0 && handlePlaySong(albumSongs[0])}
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
    </ArtworkBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerComponent: {
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  artworkContainer: {
    width: 190,
    height: 190,
    borderRadius: 26,
    overflow: 'hidden',
    borderWidth: 1.5,
    marginBottom: 16,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 18,
    elevation: 10,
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
    textAlign: 'center',
  },
  albumArtist: {
    fontSize: 15,
    fontWeight: '600',
    marginTop: 4,
  },
  albumMeta: {
    fontSize: 12,
    marginTop: 4,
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

export default AlbumDetailScreen;
