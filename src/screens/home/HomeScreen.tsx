import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
} from 'react-native';
import { Shuffle, Sparkles, Sun, Moon, ListMusic, Heart } from 'lucide-react-native';
import { useTheme } from '../../theme/useTheme';
import { useScrollNav } from '../../theme/scrollNavContext';
import { useAppDispatch, useAppSelector } from '../../store';
import { Song } from '../../types';
import audioService from '../../features/audio/audioService';
import { setCurrentSong, setIsPlaying, setQueue, setShuffle } from '../../store/slices/playerSlice';
import { toggleSongFavoriteInState } from '../../store/slices/librarySlice';
import { addPlaylist } from '../../store/slices/playlistSlice';
import { setThemeMode } from '../../store/slices/settingsSlice';
import databaseService from '../../database/databaseService';
import ArtworkBackground from '../../components/common/ArtworkBackground';
import WaterButton from '../../components/common/WaterButton';
import GlassCard from '../../components/common/GlassCard';
import Header from '../../components/common/Header';
import SectionHeader from '../../components/common/SectionHeader';
import SongItemCard from '../../components/cards/SongItemCard';
import AlbumCard from '../../components/cards/AlbumCard';
import ArtistCard from '../../components/cards/ArtistCard';
import PlaylistCard from '../../components/cards/PlaylistCard';
import SongOptionsModal from '../../components/modals/SongOptionsModal';
import AddToPlaylistModal from '../../components/modals/AddToPlaylistModal';
import CreatePlaylistModal from '../../components/modals/CreatePlaylistModal';

const getGreeting = (): string => {
  const hr = new Date().getHours();
  if (hr < 12) {return 'Good Morning';}
  if (hr < 17) {return 'Good Afternoon';}
  return 'Good Evening';
};

export const HomeScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const { colors, isDark } = useTheme();
  const scrollNav = useScrollNav();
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

  const favoriteSongs = useMemo(() => songs.filter(s => s.isFavorite), [songs]);
  const recentlyAddedSongs = useMemo(
    () => [...songs].sort((a, b) => (b.dateAdded || 0) - (a.dateAdded || 0)).slice(0, 10),
    [songs]
  );
  const madeForYouSongs = useMemo(() => {
    const pool = favoriteSongs.length > 0 ? favoriteSongs : songs;
    return pool.slice(0, 6);
  }, [favoriteSongs, songs]);

  return (
    <ArtworkBackground artworkUri={currentSong?.artworkUri} style={styles.container}>
      <Header
        title="Rosh"
        subtitle={getGreeting()}
        rightAction={
          <View style={styles.headerActions}>
            <WaterButton
              onPress={() => dispatch(setThemeMode(isDark ? 'light' : 'dark'))}
              style={[
                styles.headerBadge,
                styles.themeToggleBtn,
                {
                  backgroundColor: colors.glassBackground,
                  borderColor: colors.glassBorder,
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

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        onScroll={scrollNav?.handleScroll}
        scrollEventThrottle={16}
      >
        {/* Made For You / Hero Liquid Glass Card */}
        <GlassCard style={styles.heroBanner}>
          <View style={styles.heroInfo}>
            <Text style={[styles.madeForYouTag, { color: colors.primary }]}>
              MADE FOR YOU
            </Text>
            <Text style={[styles.heroTitle, { color: colors.textPrimary }]}>
              Personal Mix
            </Text>
            <Text style={[styles.heroSubtitle, { color: colors.textSecondary }]}>
              {songs.length} offline tracks • {albums.length} albums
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
            <Shuffle size={17} color="#FFFFFF" />
            <Text style={styles.shuffleText}>Shuffle</Text>
          </WaterButton>
        </GlassCard>

        {/* Quick Category Glass Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryRow}
        >
          <WaterButton
            style={[
              styles.categoryPill,
              { backgroundColor: colors.glassBackground, borderColor: colors.glassBorder },
            ]}
            onPress={() => navigation.navigate('LibraryTab')}
          >
            <Text style={[styles.categoryPillText, { color: colors.textPrimary }]}>
              Songs ({songs.length})
            </Text>
          </WaterButton>
          <WaterButton
            style={[
              styles.categoryPill,
              { backgroundColor: colors.glassBackground, borderColor: colors.glassBorder },
            ]}
            onPress={() => navigation.navigate('Playlists')}
          >
            <ListMusic size={14} color={colors.primary} style={styles.pillIcon} />
            <Text style={[styles.categoryPillText, { color: colors.textPrimary }]}>
              Playlists ({playlists.length})
            </Text>
          </WaterButton>
          <WaterButton
            style={[
              styles.categoryPill,
              { backgroundColor: colors.glassBackground, borderColor: colors.glassBorder },
            ]}
            onPress={() => navigation.navigate('Equalizer')}
          >
            <Text style={[styles.categoryPillText, { color: colors.textPrimary }]}>
              Equalizer
            </Text>
          </WaterButton>
          {favoriteSongs.length > 0 && (
            <WaterButton
              style={[
                styles.categoryPill,
                { backgroundColor: colors.glassBackground, borderColor: colors.glassBorder },
              ]}
              onPress={() => handlePlaySong(favoriteSongs[0], favoriteSongs)}
            >
              <Heart size={13} color={colors.primary} fill={colors.primary} style={styles.pillIcon} />
              <Text style={[styles.categoryPillText, { color: colors.textPrimary }]}>
                Favorites ({favoriteSongs.length})
              </Text>
            </WaterButton>
          )}
        </ScrollView>

        {/* Recently Played / Made For You Picks */}
        {madeForYouSongs.length > 0 && (
          <View style={styles.section}>
            <SectionHeader
              title="Recently Played & Picks"
              count={madeForYouSongs.length}
              actionText="Play All"
              onActionPress={() => handlePlaySong(madeForYouSongs[0], madeForYouSongs)}
            />
            {madeForYouSongs.slice(0, 4).map(song => (
              <SongItemCard
                key={song.id}
                song={song}
                isActive={currentSong?.id === song.id}
                isPlaying={isPlaying}
                onPress={() => handlePlaySong(song, madeForYouSongs)}
                onFavoritePress={() => handleToggleFavorite(song)}
                onOptionsPress={() => {
                  setSelectedSong(song);
                  setOptionsModalVisible(true);
                }}
              />
            ))}
          </View>
        )}

        {/* Favorite Playlists */}
        {playlists.length > 0 && (
          <View style={styles.section}>
            <SectionHeader
              title="Your Playlists"
              count={playlists.length}
              actionText="See All"
              onActionPress={() => navigation.navigate('Playlists')}
            />
            {playlists.slice(0, 3).map(pl => (
              <PlaylistCard
                key={pl.id}
                playlist={pl}
                onPress={() =>
                  navigation.navigate('PlaylistDetail', {
                    playlistId: pl.id,
                    name: pl.name,
                  })
                }
              />
            ))}
          </View>
        )}

        {/* Recently Added Albums Carousel */}
        {albums.length > 0 && (
          <View style={styles.section}>
            <SectionHeader
              title="Recently Added Albums"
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

        {/* Recently Added Songs */}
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
    </ArtworkBackground>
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
  themeToggleBtn: {
    marginRight: 8,
  },
  scrollContent: {
    paddingBottom: 155,
  },
  horizontalList: {
    paddingHorizontal: 16,
  },
  heroBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginVertical: 10,
    padding: 20,
    borderRadius: 28,
  },
  heroInfo: {
    flex: 1,
    marginRight: 12,
  },
  madeForYouTag: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 4,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '800',
  },
  heroSubtitle: {
    fontSize: 13,
    marginTop: 3,
    fontWeight: '500',
  },
  shuffleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 24,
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 22,
    marginRight: 8,
    borderWidth: 1,
  },
  pillIcon: {
    marginRight: 6,
  },
  categoryPillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  section: {
    marginTop: 10,
  },
});

export default HomeScreen;
