import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
} from 'react-native';
import { Shuffle, Sparkles, Sun, Moon } from 'lucide-react-native';
import { useTheme } from '../../theme/useTheme';
import { useAppDispatch, useAppSelector } from '../../store';
import { Song } from '../../types';
import audioService from '../../features/audio/audioService';
import { setCurrentSong, setIsPlaying, setQueue, setShuffle } from '../../store/slices/playerSlice';
import { toggleSongFavoriteInState } from '../../store/slices/librarySlice';
import { addPlaylist } from '../../store/slices/playlistSlice';
import { setThemeMode } from '../../store/slices/settingsSlice';
import databaseService from '../../database/databaseService';
import GlassBackground from '../../components/common/GlassBackground';
import WaterButton from '../../components/common/WaterButton';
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
  const { colors, isDark } = useTheme();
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
    <GlassBackground style={styles.container}>
      <Header
        title="Rosh"
        subtitle="Feel every beat"
        rightAction={
          <View style={styles.headerActions}>
            <WaterButton
              onPress={() => dispatch(setThemeMode(isDark ? 'light' : 'dark'))}
              style={[
                styles.headerBadge,
                {
                  backgroundColor: colors.glassBackground,
                  borderColor: colors.glassBorder,
                  marginRight: 8,
                },
              ]}
            >
              {isDark ? (
                <Sun size={18} color={colors.secondary} />
              ) : (
                <Moon size={18} color={colors.primary} />
              )}
            </WaterButton>
            <WaterButton
              style={[
                styles.headerBadge,
                {
                  backgroundColor: colors.glassBackground,
                  borderColor: colors.glassBorder,
                },
              ]}
              onPress={() => navigation.navigate('Equalizer')}
            >
              <Sparkles size={18} color={colors.secondary} />
            </WaterButton>
          </View>
        }
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Quick Action Glass Hero Banner */}
        <View
          style={[
            styles.heroBanner,
            {
              backgroundColor: colors.glassBackground,
              borderColor: colors.glassBorder,
              shadowColor: colors.shadowColor,
            },
          ]}
        >
          <View>
            <Text style={[styles.heroTitle, { color: colors.textPrimary }]}>
              Your Local Music
            </Text>
            <Text style={[styles.heroSubtitle, { color: colors.secondary }]}>
              {songs.length} songs • 100% Offline
            </Text>
          </View>
          <WaterButton
            onPress={handleShuffleAll}
            rippleColor="rgba(255, 255, 255, 0.45)"
            style={[
              styles.shuffleButton,
              {
                backgroundColor: colors.primary,
                shadowColor: colors.primary,
              },
            ]}
          >
            <Shuffle size={18} color="#FFFFFF" />
            <Text style={styles.shuffleText}>Shuffle</Text>
          </WaterButton>
        </View>

        {/* Quick Category Glass Pills */}
        <View style={styles.categoryRow}>
          <WaterButton
            style={[
              styles.categoryPill,
              {
                backgroundColor: colors.glassBackground,
                borderColor: colors.glassBorder,
              },
            ]}
            onPress={() => navigation.navigate('LibraryTab')}
          >
            <Text style={[styles.categoryPillText, { color: colors.textSecondary }]}>
              Songs ({songs.length})
            </Text>
          </WaterButton>
          <WaterButton
            style={[
              styles.categoryPill,
              {
                backgroundColor: colors.glassBackground,
                borderColor: colors.glassBorder,
              },
            ]}
            onPress={() => navigation.navigate('PlaylistsTab')}
          >
            <Text style={[styles.categoryPillText, { color: colors.textSecondary }]}>
              Playlists ({playlists.length})
            </Text>
          </WaterButton>
          <WaterButton
            style={[
              styles.categoryPill,
              {
                backgroundColor: colors.glassBackground,
                borderColor: colors.glassBorder,
              },
            ]}
            onPress={() => navigation.navigate('Equalizer')}
          >
            <Text style={[styles.categoryPillText, { color: colors.textSecondary }]}>
              Equalizer
            </Text>
          </WaterButton>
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
              contentContainerStyle={styles.horizontalList}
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
              contentContainerStyle={styles.horizontalList}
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
    </GlassBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  scrollContent: {
    paddingBottom: 150,
  },
  horizontalList: {
    paddingHorizontal: 16,
  },
  heroBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginVertical: 12,
    padding: 20,
    borderRadius: 28,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 6,
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  heroSubtitle: {
    fontSize: 13,
    marginTop: 4,
    fontWeight: '600',
  },
  shuffleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 22,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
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
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
  },
  categoryPillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  section: {
    marginTop: 12,
  },
});

export default HomeScreen;
