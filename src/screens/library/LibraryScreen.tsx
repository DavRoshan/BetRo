import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import {
  RefreshCw,
  FolderDown,
  Music,
  Disc3,
  Mic2,
  Folder as FolderIcon,
  Heart,
  ListMusic,
  ArrowUpDown,
} from 'lucide-react-native';
import { useTheme } from '../../theme/useTheme';
import { useScrollNav } from '../../theme/scrollNavContext';
import { useAppDispatch, useAppSelector } from '../../store';
import { Song } from '../../types';
import audioService from '../../features/audio/audioService';
import scannerService from '../../features/musicScanner/scannerService';
import { FileImporterService } from '../../features/musicScanner/fileImporterService';
import databaseService from '../../database/databaseService';
import {
  setLibraryData,
  setScanning,
  setSongSorting,
  SongSortOption,
  toggleSongFavoriteInState,
} from '../../store/slices/librarySlice';
import { setCurrentSong, setIsPlaying, setQueue } from '../../store/slices/playerSlice';
import { addPlaylist } from '../../store/slices/playlistSlice';
import ArtworkBackground from '../../components/common/ArtworkBackground';
import WaterButton from '../../components/common/WaterButton';
import Header from '../../components/common/Header';
import SongItemCard from '../../components/cards/SongItemCard';
import AlbumCard from '../../components/cards/AlbumCard';
import ArtistCard from '../../components/cards/ArtistCard';
import FolderCard from '../../components/cards/FolderCard';
import PlaylistCard from '../../components/cards/PlaylistCard';
import EmptyState from '../../components/common/EmptyState';
import SongOptionsModal from '../../components/modals/SongOptionsModal';
import AddToPlaylistModal from '../../components/modals/AddToPlaylistModal';
import CreatePlaylistModal from '../../components/modals/CreatePlaylistModal';

type LibraryTab = 'songs' | 'playlists' | 'albums' | 'artists' | 'recent' | 'favorites' | 'folders';

const TABS: { key: LibraryTab; label: string }[] = [
  { key: 'songs', label: 'Songs' },
  { key: 'playlists', label: 'Playlists' },
  { key: 'albums', label: 'Albums' },
  { key: 'artists', label: 'Artists' },
  { key: 'recent', label: 'Recently Added' },
  { key: 'favorites', label: 'Favorites' },
  { key: 'folders', label: 'Folders' },
];

const SORT_OPTIONS: { key: SongSortOption; label: string }[] = [
  { key: 'title', label: 'Title' },
  { key: 'artist', label: 'Artist' },
  { key: 'dateAdded', label: 'Recent' },
  { key: 'duration', label: 'Duration' },
];

export const LibraryScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const scrollNav = useScrollNav();
  const songs = useAppSelector(state => state.library.songs);
  const albums = useAppSelector(state => state.library.albums);
  const artists = useAppSelector(state => state.library.artists);
  const folders = useAppSelector(state => state.library.folders);
  const isScanning = useAppSelector(state => state.library.isScanning);
  const sortOption = useAppSelector(state => state.library.sortOption);
  const sortOrder = useAppSelector(state => state.library.sortOrder);
  const currentSong = useAppSelector(state => state.player.currentSong);
  const isPlaying = useAppSelector(state => state.player.isPlaying);
  const playlists = useAppSelector(state => state.playlists.playlists);

  const [activeTab, setActiveTab] = useState<LibraryTab>('songs');
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [optionsModalVisible, setOptionsModalVisible] = useState(false);
  const [addToPlaylistModalVisible, setAddToPlaylistModalVisible] = useState(false);
  const [createPlaylistModalVisible, setCreatePlaylistModalVisible] = useState(false);

  const sortedSongs = useMemo(() => {
    const copy = [...songs];
    copy.sort((a, b) => {
      let cmp = 0;
      if (sortOption === 'title') {
        cmp = a.title.localeCompare(b.title);
      } else if (sortOption === 'artist') {
        cmp = a.artist.localeCompare(b.artist);
      } else if (sortOption === 'dateAdded') {
        cmp = (a.dateAdded || 0) - (b.dateAdded || 0);
      } else if (sortOption === 'duration') {
        cmp = a.duration - b.duration;
      }
      return sortOrder === 'asc' ? cmp : -cmp;
    });
    return copy;
  }, [songs, sortOption, sortOrder]);

  const recentSongs = useMemo(
    () => [...songs].sort((a, b) => (b.dateAdded || 0) - (a.dateAdded || 0)),
    [songs]
  );

  const favoriteSongs = useMemo(() => songs.filter(s => s.isFavorite), [songs]);

  const handleScan = async () => {
    dispatch(setScanning(true));
    try {
      const scannedSongs = await scannerService.scanDeviceMusic({ forceRescan: true });
      const scannedArtists = await databaseService.getAllArtists();
      const scannedAlbums = await databaseService.getAllAlbums();
      const scannedFolders = await databaseService.getFolders();

      dispatch(
        setLibraryData({
          songs: scannedSongs,
          artists: scannedArtists,
          albums: scannedAlbums,
          folders: scannedFolders,
        })
      );
    } catch (err) {
      console.warn('Scan error:', err);
    } finally {
      dispatch(setScanning(false));
    }
  };

  const handleImportFiles = async () => {
    dispatch(setScanning(true));
    try {
      const imported = await FileImporterService.importAudioFiles();
      if (imported.length > 0) {
        const allSongs = await databaseService.getAllSongs();
        const allArtists = await databaseService.getAllArtists();
        const allAlbums = await databaseService.getAllAlbums();
        const allFolders = await databaseService.getFolders();
        dispatch(
          setLibraryData({
            songs: allSongs,
            artists: allArtists,
            albums: allAlbums,
            folders: allFolders,
          })
        );
      }
    } catch (err) {
      console.warn('Import error:', err);
    } finally {
      dispatch(setScanning(false));
    }
  };

  const handlePlaySong = async (song: Song, songList: Song[]) => {
    dispatch(setCurrentSong(song));
    dispatch(setIsPlaying(true));
    dispatch(setQueue({ songs: songList, startIndex: songList.findIndex(s => s.id === song.id) }));
    await audioService.playSong(song, songList);
  };

  const handleToggleFavorite = async (song: Song) => {
    await databaseService.toggleFavorite(song.id);
    dispatch(toggleSongFavoriteInState(song.id));
  };

  return (
    <ArtworkBackground artworkUri={currentSong?.artworkUri} style={styles.container}>
      <Header
        title="Library"
        subtitle={`${songs.length} audio files • ${albums.length} albums`}
        rightAction={
          <View style={styles.headerActions}>
            <WaterButton
              onPress={handleImportFiles}
              style={[
                styles.actionIcon,
                {
                  backgroundColor: colors.glassBackground,
                  borderColor: colors.glassBorder,
                },
              ]}
            >
              <FolderDown size={20} color={colors.secondary} />
            </WaterButton>
            <WaterButton
              onPress={handleScan}
              style={[
                styles.actionIcon,
                {
                  backgroundColor: colors.glassBackground,
                  borderColor: colors.glassBorder,
                },
              ]}
              disabled={isScanning}
            >
              {isScanning ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <RefreshCw size={20} color={colors.primaryLight} />
              )}
            </WaterButton>
          </View>
        }
      />

      {/* Apple Music Liquid Glass Capsule Segmented Bar */}
      <View
        style={[
          styles.tabCapsuleOuter,
          {
            backgroundColor: colors.glassBackground,
            borderColor: colors.glassBorder,
          },
        ]}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabContainer}
        >
          {TABS.map(tab => {
            const isActive = activeTab === tab.key;
            return (
              <WaterButton
                key={tab.key}
                onPress={() => setActiveTab(tab.key)}
                glossy={isActive}
                haptic
                style={[
                  styles.tabButton,
                  isActive
                    ? { backgroundColor: colors.primary }
                    : styles.tabButtonIdle,
                ]}
              >
                <Text
                  style={[
                    styles.tabText,
                    isActive ? styles.activeTabLabelColor : { color: colors.textSecondary },
                    isActive && styles.activeTabText,
                  ]}
                >
                  {tab.label}
                </Text>
              </WaterButton>
            );
          })}
        </ScrollView>
      </View>

      {/* Sort Bar for Songs */}
      {activeTab === 'songs' && songs.length > 0 && (
        <View style={styles.sortRow}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.sortChips}
          >
            {SORT_OPTIONS.map(opt => {
              const active = sortOption === opt.key;
              return (
                <WaterButton
                  key={opt.key}
                  onPress={() =>
                    dispatch(
                      setSongSorting({
                        option: opt.key,
                        order: active && sortOrder === 'asc' ? 'desc' : 'asc',
                      })
                    )
                  }
                  style={[
                    styles.sortPill,
                    {
                      backgroundColor: active ? colors.primaryGlow : colors.glassBackground,
                      borderColor: active ? colors.primary : colors.glassBorder,
                    },
                  ]}
                >
                  <ArrowUpDown size={12} color={active ? colors.primary : colors.textMuted} />
                  <Text
                    style={[
                      styles.sortLabel,
                      { color: active ? colors.primary : colors.textSecondary },
                    ]}
                  >
                    {opt.label}
                    {active ? (sortOrder === 'asc' ? ' ↑' : ' ↓') : ''}
                  </Text>
                </WaterButton>
              );
            })}
          </ScrollView>
        </View>
      )}

      {/* Tab Content */}
      {activeTab === 'songs' && (
        <FlatList
          data={sortedSongs}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          onScroll={scrollNav?.handleScroll}
          scrollEventThrottle={16}
          renderItem={({ item }) => (
            <SongItemCard
              song={item}
              isActive={currentSong?.id === item.id}
              isPlaying={isPlaying}
              onPress={() => handlePlaySong(item, sortedSongs)}
              onFavoritePress={() => handleToggleFavorite(item)}
              onOptionsPress={() => {
                setSelectedSong(item);
                setOptionsModalVisible(true);
              }}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon={<Music size={42} color={colors.primaryLight} />}
              title="No Songs Found"
              subtitle="Scan your device storage or import audio files directly into Rosh."
              actionText="Scan Device Storage"
              onActionPress={handleScan}
            />
          }
        />
      )}

      {activeTab === 'playlists' && (
        <FlatList
          data={playlists}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <PlaylistCard
              playlist={item}
              onPress={() =>
                navigation.navigate('PlaylistDetail', {
                  playlistId: item.id,
                  name: item.name,
                })
              }
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon={<ListMusic size={42} color={colors.primaryLight} />}
              title="No Playlists Yet"
              subtitle="Create custom offline playlists to organize your favorite tracks."
              actionText="Create Playlist"
              onActionPress={() => setCreatePlaylistModalVisible(true)}
            />
          }
        />
      )}

      {activeTab === 'albums' && (
        <FlatList
          data={albums}
          keyExtractor={item => item.id}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          contentContainerStyle={styles.gridContent}
          renderItem={({ item }) => (
            <AlbumCard
              album={item}
              size={160}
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
          ListEmptyComponent={
            <EmptyState
              icon={<Disc3 size={42} color={colors.secondary} />}
              title="No Albums Found"
              subtitle="Album groupings will appear automatically when music is scanned."
              actionText="Scan Device Storage"
              onActionPress={handleScan}
            />
          }
        />
      )}

      {activeTab === 'artists' && (
        <FlatList
          data={artists}
          keyExtractor={item => item.id}
          numColumns={3}
          columnWrapperStyle={styles.columnWrapper}
          contentContainerStyle={styles.gridContent}
          renderItem={({ item }) => (
            <ArtistCard
              artist={item}
              size={90}
              onPress={() =>
                navigation.navigate('ArtistDetail', {
                  artistId: item.id,
                  name: item.name,
                })
              }
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon={<Mic2 size={42} color={colors.primaryLight} />}
              title="No Artists Found"
              subtitle="Artists will appear here once audio files are indexed."
              actionText="Scan Device Storage"
              onActionPress={handleScan}
            />
          }
        />
      )}

      {activeTab === 'recent' && (
        <FlatList
          data={recentSongs}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <SongItemCard
              song={item}
              isActive={currentSong?.id === item.id}
              isPlaying={isPlaying}
              onPress={() => handlePlaySong(item, recentSongs)}
              onFavoritePress={() => handleToggleFavorite(item)}
              onOptionsPress={() => {
                setSelectedSong(item);
                setOptionsModalVisible(true);
              }}
            />
          )}
        />
      )}

      {activeTab === 'favorites' && (
        <FlatList
          data={favoriteSongs}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <SongItemCard
              song={item}
              isActive={currentSong?.id === item.id}
              isPlaying={isPlaying}
              onPress={() => handlePlaySong(item, favoriteSongs)}
              onFavoritePress={() => handleToggleFavorite(item)}
              onOptionsPress={() => {
                setSelectedSong(item);
                setOptionsModalVisible(true);
              }}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon={<Heart size={42} color={colors.primary} />}
              title="No Favorites Yet"
              subtitle="Tap the heart icon on any song to save it to your Favorites."
            />
          }
        />
      )}

      {activeTab === 'folders' && (
        <FlatList
          data={folders}
          keyExtractor={item => item.path}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <FolderCard
              folder={item}
              onPress={() =>
                navigation.navigate('FolderDetail', {
                  folderPath: item.path,
                  folderName: item.name,
                })
              }
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon={<FolderIcon size={42} color={colors.secondary} />}
              title="No Folders Found"
              subtitle="Music directories will appear after indexing your device."
              actionText="Scan Device Storage"
              onActionPress={handleScan}
            />
          }
        />
      )}

      {/* Modals */}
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
        onCreateNewPlaylist={() => setCreatePlaylistModalVisible(true)}
      />

      <CreatePlaylistModal
        visible={createPlaylistModalVisible}
        onClose={() => setCreatePlaylistModalVisible(false)}
        onCreate={async name => {
          const pl = await databaseService.createPlaylist(name);
          dispatch(addPlaylist(pl));
          if (selectedSong) {
            await databaseService.addSongToPlaylist(pl.id, selectedSong.id);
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
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionIcon: {
    padding: 9,
    marginLeft: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  tabCapsuleOuter: {
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 24,
    borderWidth: 1,
    padding: 4,
  },
  tabContainer: {
    gap: 4,
    alignItems: 'center',
  },
  tabButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  tabButtonIdle: {
    backgroundColor: 'transparent',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
  },
  activeTabText: {
    fontWeight: '700',
  },
  activeTabLabelColor: {
    color: '#FFFFFF',
  },
  sortRow: {
    marginBottom: 6,
  },
  sortChips: {
    paddingHorizontal: 16,
    gap: 8,
  },
  sortPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 16,
    borderWidth: 1,
    gap: 5,
  },
  sortLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  listContent: {
    paddingBottom: 155,
  },
  gridContent: {
    paddingHorizontal: 16,
    paddingBottom: 155,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
});

export default LibraryScreen;
