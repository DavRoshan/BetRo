import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
import {
  RefreshCw,
  FolderDown,
  Music,
  Disc3,
  Heart,
  Clock,
  ArrowUpDown,
  ChevronRight,
  Check,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/useTheme';
import { useScrollNav } from '../../theme/scrollNavContext';
import { radii, shadows, spacing, typography } from '../../theme/tokens';
import { StaggerReveal } from '../../theme/motion';
import { useAppDispatch, useAppSelector } from '../../store';
import { Song } from '../../types';
import audioService from '../../features/audio/audioService';
import scannerService from '../../features/musicScanner/scannerService';
import { FileImporterService } from '../../features/musicScanner/fileImporterService';
import { PermissionService } from '../../features/musicScanner/permissionService';
import databaseService from '../../database/databaseService';
import {
  setLibraryData,
  setScanning,
  setSongSorting,
  SongSortOption,
  toggleSongFavoriteInState,
} from '../../store/slices/librarySlice';
import { setCurrentSong, setIsPlaying, setQueue } from '../../store/slices/playerSlice';
import { setPlaylists } from '../../store/slices/playlistSlice';
import ArtworkBackground from '../../components/common/ArtworkBackground';
import StitchTopBar from '../../components/common/StitchTopBar';
import IconGlassButton from '../../components/common/IconGlassButton';
import SegmentedGlass, { SegmentOption } from '../../components/common/SegmentedGlass';
import SongItemCard from '../../components/cards/SongItemCard';
import AlbumCard from '../../components/cards/AlbumCard';
import ArtistCard from '../../components/cards/ArtistCard';
import PlaylistCard from '../../components/cards/PlaylistCard';
import EmptyState from '../../components/common/EmptyState';
import SongOptionsModal from '../../components/modals/SongOptionsModal';
import AddToPlaylistModal from '../../components/modals/AddToPlaylistModal';
import CreatePlaylistModal from '../../components/modals/CreatePlaylistModal';
import GlassBottomSheet from '../../components/modals/GlassBottomSheet';
import GlassButton from '../../components/common/GlassButton';
import WaterButton from '../../components/common/WaterButton';

type LibrarySegment = 'playlists' | 'albums' | 'artists' | 'songs';

const SEGMENT_OPTIONS: SegmentOption<LibrarySegment>[] = [
  { key: 'playlists', label: 'Playlists' },
  { key: 'albums', label: 'Albums' },
  { key: 'artists', label: 'Artists' },
  { key: 'songs', label: 'Songs' },
];

const SORT_OPTIONS: { key: SongSortOption; label: string }[] = [
  { key: 'title', label: 'Title' },
  { key: 'artist', label: 'Artist' },
  { key: 'dateAdded', label: 'Recently Added' },
  { key: 'duration', label: 'Duration' },
];

export const LibraryScreen = ({ route, navigation }: any) => {
  const dispatch = useAppDispatch();
  const { colors, reduceTransparency } = useTheme();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scrollNav = useScrollNav();

  const albumGridSize = Math.floor(
    (width - spacing.screenPadding * 2 - spacing.cardGap) / 2
  );
  const artistGridSize = Math.floor(
    (width - spacing.screenPadding * 2 - spacing.cardGap * 2) / 3
  );

  const songs = useAppSelector(state => state.library.songs);
  const albums = useAppSelector(state => state.library.albums);
  const artists = useAppSelector(state => state.library.artists);
  const isScanning = useAppSelector(state => state.library.isScanning);
  const sortOption = useAppSelector(state => state.library.sortOption);
  const sortOrder = useAppSelector(state => state.library.sortOrder);
  const currentSong = useAppSelector(state => state.player.currentSong);
  const isPlaying = useAppSelector(state => state.player.isPlaying);
  const playlists = useAppSelector(state => state.playlists.playlists);

  const [activeSegment, setActiveSegment] = useState<LibrarySegment>('songs');
  const [hasPermission, setHasPermission] = useState(true);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [optionsModalVisible, setOptionsModalVisible] = useState(false);
  const [addToPlaylistModalVisible, setAddToPlaylistModalVisible] = useState(false);
  const [createPlaylistModalVisible, setCreatePlaylistModalVisible] = useState(false);
  const [sortSheetVisible, setSortSheetVisible] = useState(false);

  useEffect(() => {
    const seg = route?.params?.initialSegment as LibrarySegment | undefined;
    if (seg && SEGMENT_OPTIONS.some(o => o.key === seg)) {
      setActiveSegment(seg);
    }
  }, [route?.params?.initialSegment]);

  useEffect(() => {
    PermissionService.checkAudioPermission().then(setHasPermission).catch(() => {});
  }, [songs.length]);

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

  const handleOpenSortSheet = () => {
    setSortSheetVisible(true);
  };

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
    dispatch(
      setQueue({
        songs: songList,
        startIndex: Math.max(0, songList.findIndex(s => s.id === song.id)),
      })
    );
    await audioService.playSong(song, songList);
  };

  const handleToggleFavorite = async (song: Song) => {
    await databaseService.toggleFavorite(song.id);
    dispatch(toggleSongFavoriteInState(song.id));
  };

  const renderQuickEntries = () => (
    <View style={styles.quickEntries}>
      <WaterButton
        onPress={() => {
          if (favoriteSongs.length > 0) {
            handlePlaySong(favoriteSongs[0], favoriteSongs);
          }
        }}
        style={[
          styles.quickRow,
          shadows.glass,
          {
            backgroundColor: reduceTransparency
              ? colors.backgroundElevated
              : colors.glassFill,
            borderTopColor: colors.glassBorderLight,
            borderLeftColor: colors.glassBorderLight,
            borderRightColor: colors.glassBorderDim,
            borderBottomColor: colors.glassBorderDim,
          },
        ]}
      >
        <View style={[styles.quickIcon, { backgroundColor: colors.accentSoft }]}>
          <Heart size={20} color={colors.accent} fill={colors.accent} />
        </View>
        <View style={styles.quickText}>
          <Text style={[styles.quickTitle, { color: colors.textPrimary }]}>Favorites</Text>
          <Text style={[styles.quickSub, { color: colors.textSecondary }]}>
            {favoriteSongs.length} {favoriteSongs.length === 1 ? 'song' : 'songs'}
          </Text>
        </View>
        <ChevronRight size={18} color={colors.textTertiary} />
      </WaterButton>

      <WaterButton
        onPress={() => {
          if (recentSongs.length > 0) {
            handlePlaySong(recentSongs[0], recentSongs);
          }
        }}
        style={[
          styles.quickRow,
          shadows.glass,
          {
            backgroundColor: reduceTransparency
              ? colors.backgroundElevated
              : colors.glassFill,
            borderTopColor: colors.glassBorderLight,
            borderLeftColor: colors.glassBorderLight,
            borderRightColor: colors.glassBorderDim,
            borderBottomColor: colors.glassBorderDim,
          },
        ]}
      >
        <View style={[styles.quickIcon, { backgroundColor: colors.glassFillStrong }]}>
          <Clock size={20} color={colors.textPrimary} />
        </View>
        <View style={styles.quickText}>
          <Text style={[styles.quickTitle, { color: colors.textPrimary }]}>
            Recently Added
          </Text>
          <Text style={[styles.quickSub, { color: colors.textSecondary }]}>
            {recentSongs.length} {recentSongs.length === 1 ? 'song' : 'songs'}
          </Text>
        </View>
        <ChevronRight size={18} color={colors.textTertiary} />
      </WaterButton>
    </View>
  );

  const bottomPadding = insets.bottom + spacing.floatingBottomClearance;

  return (
    <ArtworkBackground artworkUri={currentSong?.artworkUri} style={styles.container}>
      <StitchTopBar
        title="Library"
        onQueuePress={() => navigation.navigate('Queue')}
        onAppearancePress={() => navigation.navigate('Appearance')}
      />
      {/* 1. Large Title "Library" with sort & filter IconGlassButtons */}
      <StaggerReveal index={0} style={[styles.headerRow, { paddingTop: spacing.md }]}>
        <View>
          <View style={styles.eyebrowRow}>
            <View style={[styles.eyebrowDot, { backgroundColor: colors.accent }]} />
            <Text style={[styles.eyebrowText, { color: colors.textSecondary }]}>
              OFFLINE COLLECTION
            </Text>
          </View>
          <Text style={[styles.largeTitle, { color: colors.textPrimary }]}>Library</Text>
        </View>
        <View style={styles.headerActions}>
          <IconGlassButton
            onPress={handleOpenSortSheet}
            accessibilityLabel={`Sort by ${sortOption}`}
            icon={<ArrowUpDown size={20} color={colors.textPrimary} />}
          />
          <IconGlassButton
            onPress={handleImportFiles}
            accessibilityLabel="Import audio files"
            icon={<FolderDown size={20} color={colors.textPrimary} />}
          />
          <IconGlassButton
            onPress={handleScan}
            disabled={isScanning}
            accessibilityLabel="Scan device music"
            icon={
              isScanning ? (
                <ActivityIndicator size="small" color={colors.accent} />
              ) : (
                <RefreshCw size={20} color={colors.accent} />
              )
            }
          />
        </View>
      </StaggerReveal>

      {/* 2. SegmentedGlass */}
      <View style={styles.segmentWrap}>
        <SegmentedGlass
          options={SEGMENT_OPTIONS}
          selectedKey={activeSegment}
          onSelect={setActiveSegment}
        />
      </View>

      {/* 3. Content per active segment */}
      {activeSegment === 'songs' && (
        <FlatList
          data={sortedSongs}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: bottomPadding }}
          onScroll={scrollNav?.handleScroll}
          scrollEventThrottle={16}
          ListHeaderComponent={renderQuickEntries}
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
              icon={<Music size={36} color={colors.textSecondary} />}
              title={hasPermission ? 'No Songs Found' : 'Audio Permission Required'}
              subtitle={
                hasPermission
                  ? 'Tap refresh to scan local audio files.'
                  : 'Grant audio access so Rosh can scan and play your offline music.'
              }
              actionText={hasPermission ? 'Scan Music' : 'Grant Permission'}
              onActionPress={async () => {
                if (!hasPermission) {
                  const ok = await PermissionService.requestAudioPermission();
                  setHasPermission(ok);
                  if (!ok) {
                    return;
                  }
                }
                await handleScan();
              }}
            />
          }
        />
      )}

      {activeSegment === 'playlists' && (
        <FlatList
          data={playlists}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: bottomPadding }}
          onScroll={scrollNav?.handleScroll}
          scrollEventThrottle={16}
          ListHeaderComponent={renderQuickEntries}
          renderItem={({ item }) => (
            <PlaylistCard
              playlist={item}
              variant="row"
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
              title="No Playlists Yet"
              subtitle="Create a playlist from any song menu."
              actionText="Create Playlist"
              onActionPress={() => setCreatePlaylistModalVisible(true)}
            />
          }
        />
      )}

      {activeSegment === 'albums' && (
        <FlatList
          key="albums-grid"
          data={albums}
          numColumns={2}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={[styles.gridContent, { paddingBottom: bottomPadding }]}
          onScroll={scrollNav?.handleScroll}
          scrollEventThrottle={16}
          ListHeaderComponent={renderQuickEntries}
          renderItem={({ item }) => (
            <AlbumCard
              album={item}
              size={albumGridSize}
              noMargin
              onPress={() =>
                navigation.navigate('AlbumDetail', {
                  albumId: item.id,
                  title: item.title,
                })
              }
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon={<Disc3 size={36} color={colors.textSecondary} />}
              title="No Albums Found"
              subtitle="Scan your device to group songs into albums."
            />
          }
        />
      )}

      {activeSegment === 'artists' && (
        <FlatList
          key="artists-grid"
          data={artists}
          numColumns={3}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={[styles.gridContent, { paddingBottom: bottomPadding }]}
          onScroll={scrollNav?.handleScroll}
          scrollEventThrottle={16}
          ListHeaderComponent={renderQuickEntries}
          renderItem={({ item }) => (
            <ArtistCard
              artist={item}
              size={artistGridSize}
              noMargin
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
              title="No Artists Found"
              subtitle="Scan your device to browse by artist."
            />
          }
        />
      )}

      <SongOptionsModal
        visible={optionsModalVisible}
        song={selectedSong}
        onClose={() => setOptionsModalVisible(false)}
        onPlayNext={() => selectedSong && audioService.playNext(selectedSong)}
        onAddToQueue={() => selectedSong && audioService.addToQueue(selectedSong)}
        onAddToPlaylist={() => setAddToPlaylistModalVisible(true)}
        onToggleFavorite={() => selectedSong && handleToggleFavorite(selectedSong)}
        onGoToAlbum={
          selectedSong
            ? () =>
                navigation.navigate('AlbumDetail', {
                  albumId: selectedSong.albumId || selectedSong.album,
                  title: selectedSong.album,
                })
            : undefined
        }
        onGoToArtist={
          selectedSong
            ? () =>
                navigation.navigate('ArtistDetail', {
                  artistId: selectedSong.artistId || selectedSong.artist,
                  name: selectedSong.artist,
                })
            : undefined
        }
      />

      <GlassBottomSheet
        visible={sortSheetVisible}
        onClose={() => setSortSheetVisible(false)}
      >
        <View style={styles.sortHeader}>
          <Text style={[styles.sortTitle, { color: colors.textPrimary }]}>Sort Songs</Text>
          <IconGlassButton
            onPress={() => setSortSheetVisible(false)}
            accessibilityLabel="Close sort"
            icon={<X size={20} color={colors.textPrimary} />}
          />
        </View>
        {SORT_OPTIONS.map(opt => {
          const selected = sortOption === opt.key;
          return (
            <WaterButton
              key={opt.key}
              onPress={() => {
                dispatch(setSongSorting({ option: opt.key, order: sortOrder }));
                setSortSheetVisible(false);
              }}
              style={[styles.sortRow, selected && { backgroundColor: colors.glassFill }]}
            >
              <Text style={[styles.sortLabel, { color: colors.textPrimary }]}>{opt.label}</Text>
              {selected && <Check size={18} color={colors.accent} />}
            </WaterButton>
          );
        })}
        <GlassButton
          onPress={() =>
            dispatch(
              setSongSorting({
                option: sortOption,
                order: sortOrder === 'asc' ? 'desc' : 'asc',
              })
            )
          }
          style={styles.sortOrderBtn}
        >
          <ArrowUpDown size={16} color={colors.textPrimary} />
          <Text style={[styles.sortLabel, { color: colors.textPrimary }]}>
            Order: {sortOrder === 'asc' ? 'Ascending' : 'Descending'}
          </Text>
        </GlassButton>
      </GlassBottomSheet>

      <AddToPlaylistModal
        visible={addToPlaylistModalVisible}
        song={selectedSong}
        playlists={playlists}
        onClose={() => setAddToPlaylistModalVisible(false)}
        onSelectPlaylist={async playlistId => {
          if (selectedSong) {
            await databaseService.addSongToPlaylist(playlistId, selectedSong.id);
            dispatch(setPlaylists(await databaseService.getAllPlaylists()));
          }
        }}
        onCreateNewPlaylist={() => setCreatePlaylistModalVisible(true)}
      />

      <CreatePlaylistModal
        visible={createPlaylistModalVisible}
        onClose={() => setCreatePlaylistModalVisible(false)}
        onCreate={async name => {
          const pl = await databaseService.createPlaylist(name);
          if (selectedSong) {
            await databaseService.addSongToPlaylist(pl.id, selectedSong.id);
          }
          dispatch(setPlaylists(await databaseService.getAllPlaylists()));
        }}
      />
    </ArtworkBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: spacing.sm,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  eyebrowDot: {
    width: 6,
    height: 6,
    borderRadius: radii.pill,
  },
  eyebrowText: {
    ...typography.caption,
    letterSpacing: 0.8,
    fontWeight: '600',
  },
  largeTitle: {
    ...typography.largeTitle,
  },
  headerActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  segmentWrap: {
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: spacing.md,
  },
  quickEntries: {
    paddingHorizontal: spacing.screenPadding,
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  quickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.card,
    borderWidth: 1,
    padding: spacing.sm + 4,
    gap: spacing.cardGap,
  },
  quickIcon: {
    width: 44,
    height: 44,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickText: {
    flex: 1,
  },
  quickTitle: {
    ...typography.headline,
  },
  quickSub: {
    ...typography.caption,
  },
  gridContent: {
    paddingHorizontal: spacing.screenPadding,
  },
  gridRow: {
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  sortHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  sortTitle: {
    ...typography.title,
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
  },
  sortLabel: {
    ...typography.bodySemibold,
  },
  sortOrderBtn: {
    marginTop: spacing.md,
  },
});

export default LibraryScreen;
