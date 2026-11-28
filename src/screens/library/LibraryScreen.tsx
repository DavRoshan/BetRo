import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import {
  RefreshCw,
  FolderDown,
  Music,
  Disc3,
  Mic2,
  Folder as FolderIcon,
} from 'lucide-react-native';
import { colors } from '../../theme/colors';
import { useAppDispatch, useAppSelector } from '../../store';
import { Song } from '../../types';
import audioService from '../../features/audio/audioService';
import scannerService from '../../features/musicScanner/scannerService';
import { FileImporterService } from '../../features/musicScanner/fileImporterService';
import databaseService from '../../database/databaseService';
import {
  setLibraryData,
  setScanning,
  toggleSongFavoriteInState,
} from '../../store/slices/librarySlice';
import { setCurrentSong, setIsPlaying, setQueue } from '../../store/slices/playerSlice';
import { addPlaylist } from '../../store/slices/playlistSlice';
import Header from '../../components/common/Header';
import SongItemCard from '../../components/cards/SongItemCard';
import AlbumCard from '../../components/cards/AlbumCard';
import ArtistCard from '../../components/cards/ArtistCard';
import FolderCard from '../../components/cards/FolderCard';
import EmptyState from '../../components/common/EmptyState';
import SongOptionsModal from '../../components/modals/SongOptionsModal';
import AddToPlaylistModal from '../../components/modals/AddToPlaylistModal';
import CreatePlaylistModal from '../../components/modals/CreatePlaylistModal';

type LibraryTab = 'songs' | 'albums' | 'artists' | 'folders';

export const LibraryScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const songs = useAppSelector(state => state.library.songs);
  const albums = useAppSelector(state => state.library.albums);
  const artists = useAppSelector(state => state.library.artists);
  const folders = useAppSelector(state => state.library.folders);
  const isScanning = useAppSelector(state => state.library.isScanning);
  const currentSong = useAppSelector(state => state.player.currentSong);
  const isPlaying = useAppSelector(state => state.player.isPlaying);
  const playlists = useAppSelector(state => state.playlists.playlists);

  const [activeTab, setActiveTab] = useState<LibraryTab>('songs');
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [optionsModalVisible, setOptionsModalVisible] = useState(false);
  const [addToPlaylistModalVisible, setAddToPlaylistModalVisible] = useState(false);
  const [createPlaylistModalVisible, setCreatePlaylistModalVisible] = useState(false);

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
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <Header
        title="Music Library"
        subtitle={`${songs.length} audio files found`}
        rightAction={
          <View style={styles.headerActions}>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleImportFiles}
              style={styles.actionIcon}
            >
              <FolderDown size={20} color={colors.secondary} />
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleScan}
              style={styles.actionIcon}
              disabled={isScanning}
            >
              {isScanning ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <RefreshCw size={20} color={colors.primaryLight} />
              )}
            </TouchableOpacity>
          </View>
        }
      />

      {/* Library Sub-Tabs */}
      <View style={styles.tabContainer}>
        {(['songs', 'albums', 'artists', 'folders'] as LibraryTab[]).map(tab => {
          const isActive = activeTab === tab;
          return (
            <TouchableOpacity
              key={tab}
              activeOpacity={0.7}
              onPress={() => setActiveTab(tab)}
              style={[styles.tabButton, isActive && styles.activeTabButton]}
            >
              <Text style={[styles.tabText, isActive && styles.activeTabText]}>
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Tab Content */}
      {activeTab === 'songs' && (
        <FlatList
          data={songs}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <SongItemCard
              song={item}
              isActive={currentSong?.id === item.id}
              isPlaying={isPlaying}
              onPress={() => handlePlaySong(item, songs)}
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
              subtitle="Scan your device storage or import audio files directly into BETRO."
              actionText="Scan Device Storage"
              onActionPress={handleScan}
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
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionIcon: {
    padding: 8,
    marginLeft: 6,
    borderRadius: 20,
    backgroundColor: colors.surfaceElevated,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    padding: 4,
    borderRadius: 14,
    marginHorizontal: 16,
    marginVertical: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 10,
  },
  activeTabButton: {
    backgroundColor: colors.primary,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  activeTabText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  listContent: {
    paddingBottom: 110,
  },
  gridContent: {
    paddingHorizontal: 16,
    paddingBottom: 110,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
});

export default LibraryScreen;

