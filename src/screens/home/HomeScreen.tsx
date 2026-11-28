import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  StatusBar,
} from 'react-native';
import { Shuffle, Sparkles } from 'lucide-react-native';
import { colors } from '../../theme/colors';
import { useAppDispatch, useAppSelector } from '../../store';
import { Song } from '../../types';
import audioService from '../../features/audio/audioService';
import { setCurrentSong, setIsPlaying, setQueue, setShuffle } from '../../store/slices/playerSlice';
import { toggleSongFavoriteInState } from '../../store/slices/librarySlice';
import { addPlaylist } from '../../store/slices/playlistSlice';
import databaseService from '../../database/databaseService';
import Header from '../../components/common/Header';
import SectionHeader from '../../components/common/SectionHeader';
import SongItemCard from '../../components/cards/SongItemCard';
import AlbumCard from '../../components/cards/AlbumCard';
import ArtistCard from '../../components/cards/ArtistCard';
import SongOptionsModal from '../../components/modals/SongOptionsModal';
import AddToPlaylistModal from '../../components/modals/AddToPlaylistModal';
import CreatePlaylistModal from '../../components/modals/CreatePlaylistModal';

export const HomeScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const songs = useAppSelector(state => state.library.songs);
  const albums = useAppSelector(state => state.library.albums);
  const artists = useAppSelector(state => state.library.artists);
  const playlists = useAppSelector(state => state.playlists.playlists);
  const currentSong = useAppSelector(state => state.player.currentSong);
  const isPlaying = useAppSelector(state => state.player.isPlaying);

  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [optionsModalVisible, setOptionsModalVisible] = useState(false);
  const [addToPlaylistModalVisible, setAddToPlaylistModalVisible] = useState(false);
  const [createPlaylistModalVisible, setCreatePlaylistModalVisible] = useState(false);

  const handlePlaySong = async (song: Song, songList: Song[]) => {
    dispatch(setCurrentSong(song));
    dispatch(setIsPlaying(true));
    dispatch(setQueue({ songs: songList, startIndex: songList.findIndex(s => s.id === song.id) }));
    await audioService.playSong(song, songList);
  };

  const handleShuffleAll = async () => {
    if (songs.length === 0) {return;}
    const randomIndex = Math.floor(Math.random() * songs.length);
    const firstSong = songs[randomIndex];
    await audioService.setShuffleEnabled(true);
    dispatch(setShuffle(true));
    await handlePlaySong(firstSong, songs);
  };

  const handleToggleFavorite = async (song: Song) => {
    await databaseService.toggleFavorite(song.id);
    dispatch(toggleSongFavoriteInState(song.id));
  };

  const handleSelectPlaylist = async (playlistId: string) => {
    if (selectedSong) {
      await databaseService.addSongToPlaylist(playlistId, selectedSong.id);
    }
  };

  const handleCreatePlaylist = async (name: string) => {
    const pl = await databaseService.createPlaylist(name);
    dispatch(addPlaylist(pl));
    if (selectedSong) {
      await databaseService.addSongToPlaylist(pl.id, selectedSong.id);
    }
  };

  const favoriteSongs = songs.filter(s => s.isFavorite);
  const recentlyAddedSongs = [...songs].sort((a, b) => (b.dateAdded || 0) - (a.dateAdded || 0)).slice(0, 10);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <Header
        title="BETRO"
        subtitle="Feel every beat"
        rightAction={
          <TouchableOpacity
            style={styles.headerBadge}
            onPress={() => navigation.navigate('Equalizer')}
          >
            <Sparkles size={18} color={colors.secondary} />
          </TouchableOpacity>
        }
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Quick Action Banner */}
        <View style={styles.heroBanner}>
          <View>
            <Text style={styles.heroTitle}>Your Local Music</Text>
            <Text style={styles.heroSubtitle}>
              {songs.length} songs • 100% Offline
            </Text>
          </View>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleShuffleAll}
            style={styles.shuffleButton}
          >
            <Shuffle size={18} color="#FFFFFF" />
            <Text style={styles.shuffleText}>Shuffle</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Category Buttons */}
        <View style={styles.categoryRow}>
          <TouchableOpacity
            style={styles.categoryPill}
            onPress={() => navigation.navigate('LibraryTab')}
          >
            <Text style={styles.categoryPillText}>Songs ({songs.length})</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.categoryPill}
            onPress={() => navigation.navigate('PlaylistsTab')}
          >
            <Text style={styles.categoryPillText}>Playlists ({playlists.length})</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.categoryPill}
            onPress={() => navigation.navigate('Equalizer')}
          >
            <Text style={styles.categoryPillText}>Equalizer</Text>
          </TouchableOpacity>
        </View>

        {/* Favourites Section */}
        {favoriteSongs.length > 0 && (
          <View style={styles.section}>
            <SectionHeader
              title="Favourites"
              count={favoriteSongs.length}
              actionText="Play All"
              onActionPress={() => handlePlaySong(favoriteSongs[0], favoriteSongs)}
            />
            {favoriteSongs.slice(0, 5).map(song => (
              <SongItemCard
                key={song.id}
                song={song}
                isActive={currentSong?.id === song.id}
                isPlaying={isPlaying}
                onPress={() => handlePlaySong(song, favoriteSongs)}
                onFavoritePress={() => handleToggleFavorite(song)}
                onOptionsPress={() => {
                  setSelectedSong(song);
                  setOptionsModalVisible(true);
                }}
              />
            ))}
          </View>
        )}

        {/* Albums Carousel */}
        {albums.length > 0 && (
          <View style={styles.section}>
            <SectionHeader
              title="Albums"
              count={albums.length}
              actionText="View All"
              onActionPress={() => navigation.navigate('LibraryTab')}
            />
            <FlatList
              horizontal
              data={albums}
              keyExtractor={item => item.id}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16 }}
              renderItem={({ item }) => (
                <AlbumCard
                  album={item}
                  onPress={() =>
                    navigation.navigate('AlbumDetail', {
                      albumId: item.id,
                      title: item.title,
                    })
                  }
                  onPlayPress={async () => {
                    const albumSongs = await databaseService.getSongsByAlbum(item.title);
                    if (albumSongs.length > 0) {
                      handlePlaySong(albumSongs[0], albumSongs);
                    }
                  }}
                />
              )}
            />
          </View>
        )}

        {/* Artists Carousel */}
        {artists.length > 0 && (
          <View style={styles.section}>
            <SectionHeader
              title="Artists"
              count={artists.length}
              actionText="View All"
              onActionPress={() => navigation.navigate('LibraryTab')}
            />
            <FlatList
              horizontal
              data={artists}
              keyExtractor={item => item.id}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16 }}
              renderItem={({ item }) => (
                <ArtistCard
                  artist={item}
                  onPress={() =>
                    navigation.navigate('ArtistDetail', {
                      artistId: item.id,
                      name: item.name,
                    })
                  }
                />
              )}
            />
          </View>
        )}

        {/* Recently Added Section */}
        {recentlyAddedSongs.length > 0 && (
          <View style={styles.section}>
            <SectionHeader
              title="Recently Added"
              count={recentlyAddedSongs.length}
            />
            {recentlyAddedSongs.map(song => (
              <SongItemCard
                key={song.id}
                song={song}
                isActive={currentSong?.id === song.id}
                isPlaying={isPlaying}
                onPress={() => handlePlaySong(song, recentlyAddedSongs)}
                onFavoritePress={() => handleToggleFavorite(song)}
                onOptionsPress={() => {
                  setSelectedSong(song);
                  setOptionsModalVisible(true);
                }}
              />
            ))}
          </View>
        )}
      </ScrollView>

      {/* Modals */}
      <SongOptionsModal
        visible={optionsModalVisible}
        song={selectedSong}
        onClose={() => setOptionsModalVisible(false)}
        onPlayNext={() => selectedSong && audioService.playNext(selectedSong)}
        onAddToQueue={() => selectedSong && audioService.addToQueue(selectedSong)}
        onAddToPlaylist={() => setAddToPlaylistModalVisible(true)}
        onToggleFavorite={() => selectedSong && handleToggleFavorite(selectedSong)}
        onGoToAlbum={() => {
          if (selectedSong) {
            navigation.navigate('AlbumDetail', {
              albumId: selectedSong.albumId || selectedSong.album,
              title: selectedSong.album,
            });
          }
        }}
        onGoToArtist={() => {
          if (selectedSong) {
            navigation.navigate('ArtistDetail', {
              artistId: selectedSong.artistId || selectedSong.artist,
              name: selectedSong.artist,
            });
          }
        }}
      />

      <AddToPlaylistModal
        visible={addToPlaylistModalVisible}
        song={selectedSong}
        playlists={playlists}
        onClose={() => setAddToPlaylistModalVisible(false)}
        onSelectPlaylist={handleSelectPlaylist}
        onCreateNewPlaylist={() => setCreatePlaylistModalVisible(true)}
      />

      <CreatePlaylistModal
        visible={createPlaylistModalVisible}
        onClose={() => setCreatePlaylistModalVisible(false)}
        onCreate={handleCreatePlaylist}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingBottom: 110,
  },
  heroBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceElevated,
    marginHorizontal: 16,
    marginVertical: 12,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  heroSubtitle: {
    fontSize: 13,
    color: colors.secondary,
    marginTop: 4,
    fontWeight: '500',
  },
  shuffleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
  shuffleText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
    marginLeft: 6,
  },
  categoryRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginVertical: 8,
  },
  categoryPill: {
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryPillText: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  section: {
    marginTop: 12,
  },
});

export default HomeScreen;

