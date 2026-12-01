import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  View,
  Text,
  StyleSheet,
  FlatList,
  ScrollView,
} from 'react-native';
import { Music, Heart, Disc3, Mic2, ListMusic, Folder, Clock, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/useTheme';
import { useScrollNav } from '../../theme/scrollNavContext';
import { glassTokens, palette, radii, shadows, spacing, typography } from '../../theme/tokens';
import { StaggerReveal } from '../../theme/motion';
import { useAppDispatch, useAppSelector } from '../../store';
import { Song } from '../../types';
import audioService from '../../features/audio/audioService';
import databaseService from '../../database/databaseService';
import { setCurrentSong, setIsPlaying, setQueue } from '../../store/slices/playerSlice';
import { toggleSongFavoriteInState } from '../../store/slices/librarySlice';
import { addPlaylist, setPlaylists } from '../../store/slices/playlistSlice';
import ArtworkBackground from '../../components/common/ArtworkBackground';
import StitchTopBar from '../../components/common/StitchTopBar';
import WaterButton from '../../components/common/WaterButton';
import SearchBar from '../../components/common/SearchBar';
import SectionHeader from '../../components/common/SectionHeader';
import SongItemCard from '../../components/cards/SongItemCard';
import AlbumCard from '../../components/cards/AlbumCard';
import ArtistCard from '../../components/cards/ArtistCard';
import EmptyState from '../../components/common/EmptyState';
import SongOptionsModal from '../../components/modals/SongOptionsModal';
import AddToPlaylistModal from '../../components/modals/AddToPlaylistModal';
import CreatePlaylistModal from '../../components/modals/CreatePlaylistModal';

const SEARCH_SUGGESTIONS = ['Remix', 'Chill', 'Bass', 'Acoustic', 'Beat', 'Love'];

export const SearchScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const { colors, reduceMotion, reduceTransparency } = useTheme();
  const insets = useSafeAreaInsets();
  const scrollNav = useScrollNav();

  const allSongs = useAppSelector(state => state.library.songs);
  const allAlbums = useAppSelector(state => state.library.albums);
  const allArtists = useAppSelector(state => state.library.artists);
  const currentSong = useAppSelector(state => state.player.currentSong);
  const isPlaying = useAppSelector(state => state.player.isPlaying);
  const playlists = useAppSelector(state => state.playlists.playlists);

  const [query, setQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [optionsModalVisible, setOptionsModalVisible] = useState(false);
  const [addToPlaylistModalVisible, setAddToPlaylistModalVisible] = useState(false);
  const [createPlaylistModalVisible, setCreatePlaylistModalVisible] = useState(false);

  const crossFade = useRef(new Animated.Value(1)).current;
  const q = query.trim().toLowerCase();
  const hasQuery = q.length > 0;

  useEffect(() => {
    if (reduceMotion) {
      crossFade.setValue(1);
      return;
    }
    crossFade.setValue(0.6);
    Animated.timing(crossFade, {
      toValue: 1,
      duration: 220,
      useNativeDriver: true,
    }).start();
  }, [hasQuery, reduceMotion, crossFade]);

  const filteredSongs = useMemo(
    () =>
      q
        ? allSongs.filter(
            s =>
              s.title.toLowerCase().includes(q) ||
              s.artist.toLowerCase().includes(q) ||
              s.album.toLowerCase().includes(q)
          )
        : [],
    [allSongs, q]
  );

  const filteredAlbums = useMemo(
    () =>
      q
        ? allAlbums.filter(
            a => a.title.toLowerCase().includes(q) || a.artist.toLowerCase().includes(q)
          )
        : [],
    [allAlbums, q]
  );

  const filteredArtists = useMemo(
    () => (q ? allArtists.filter(a => a.name.toLowerCase().includes(q)) : []),
    [allArtists, q]
  );

  const recordSearchTerm = (term: string) => {
    const clean = term.trim();
    if (!clean) {
      return;
    }
    setRecentSearches(prev => [clean, ...prev.filter(t => t !== clean)].slice(0, 6));
  };

  const handlePlaySong = async (song: Song) => {
    recordSearchTerm(query);
    dispatch(setCurrentSong(song));
    dispatch(setIsPlaying(true));
    dispatch(
      setQueue({
        songs: filteredSongs,
        startIndex: Math.max(0, filteredSongs.findIndex(s => s.id === song.id)),
      })
    );
    await audioService.playSong(song, filteredSongs);
  };

  const handleToggleFavorite = async (song: Song) => {
    await databaseService.toggleFavorite(song.id);
    dispatch(toggleSongFavoriteInState(song.id));
  };

  const browseCategories = [
    {
      label: 'Favorites',
      accent: palette.accent,
      icon: <Heart size={20} color={colors.textPrimary} fill={colors.textPrimary} />,
      onPress: () => navigation.navigate('LibraryTab', { initialSegment: 'songs' }),
    },
    {
      label: 'Albums',
      accent: palette.purple,
      icon: <Disc3 size={20} color={colors.textPrimary} />,
      onPress: () => navigation.navigate('LibraryTab', { initialSegment: 'albums' }),
    },
    {
      label: 'Artists',
      accent: palette.teal,
      icon: <Mic2 size={20} color={colors.textPrimary} />,
      onPress: () => navigation.navigate('LibraryTab', { initialSegment: 'artists' }),
    },
    {
      label: 'Playlists',
      accent: palette.coral,
      icon: <ListMusic size={20} color={colors.textPrimary} />,
      onPress: () => navigation.navigate('LibraryTab', { initialSegment: 'playlists' }),
    },
    {
      label: 'Folders',
      accent: palette.emerald,
      icon: <Folder size={20} color={colors.textPrimary} />,
      onPress: () => navigation.navigate('LibraryTab', { initialSegment: 'songs' }),
    },
    {
      label: 'Recently Added',
      accent: palette.amber,
      icon: <Clock size={20} color={colors.textPrimary} />,
      onPress: () => navigation.navigate('LibraryTab', { initialSegment: 'songs' }),
    },
  ];

  const hasResults =
    filteredSongs.length > 0 || filteredAlbums.length > 0 || filteredArtists.length > 0;

  return (
    <ArtworkBackground artworkUri={currentSong?.artworkUri} style={styles.container}>
      <StitchTopBar
        title="Search"
        onQueuePress={() => navigation.navigate('Queue')}
        onAppearancePress={() => navigation.navigate('Appearance')}
      />
      {/* 1. Large title "Search" + 2. Pinned SearchBar */}
      <StaggerReveal index={0} style={[styles.pinnedHeader, { paddingTop: spacing.md }]}>
        <View style={styles.eyebrowRow}>
          <View style={[styles.eyebrowDot, { backgroundColor: colors.accent }]} />
          <Text style={[styles.eyebrowText, { color: colors.textSecondary }]}>
            DISCOVER
          </Text>
        </View>
        <Text style={[styles.largeTitle, { color: colors.textPrimary }]}>Search</Text>
      </StaggerReveal>
      <SearchBar
        value={query}
        onChangeText={setQuery}
        placeholder="Artists, songs, albums..."
        onClear={() => setQuery('')}
      />

      <Animated.View style={[styles.bodyWrap, { opacity: crossFade }]}>
        {q.length === 0 ? (
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
              styles.scrollContent,
              { paddingBottom: insets.bottom + spacing.floatingBottomClearance },
            ]}
            onScroll={scrollNav?.handleScroll}
            scrollEventThrottle={16}
          >
            {recentSearches.length > 0 && (
              <View style={styles.block}>
                <SectionHeader
                  title="Recent Searches"
                  actionText="Clear"
                  onActionPress={() => setRecentSearches([])}
                />
                {recentSearches.map(term => (
                  <View key={term} style={styles.recentRow}>
                    <WaterButton
                      onPress={() => setQuery(term)}
                      style={styles.recentTap}
                    >
                      <Clock size={16} color={colors.textSecondary} />
                      <Text style={[styles.recentText, { color: colors.textPrimary }]}>
                        {term}
                      </Text>
                    </WaterButton>
                    <WaterButton
                      onPress={() =>
                        setRecentSearches(prev => prev.filter(t => t !== term))
                      }
                      accessibilityLabel={`Remove ${term}`}
                      style={styles.recentClearBtn}
                    >
                      <X size={16} color={colors.textSecondary} />
                    </WaterButton>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.block}>
              <SectionHeader title="Browse Categories" />
              <View style={styles.catGrid}>
                {browseCategories.map(cat => (
                  <View key={cat.label} style={styles.catCell}>
                    <WaterButton
                      onPress={cat.onPress}
                      style={[
                        styles.catCard,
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
                      <View style={[styles.catBadge, { backgroundColor: cat.accent }]}>
                        {cat.icon}
                      </View>
                      <Text style={[styles.catLabel, { color: colors.textPrimary }]}>
                        {cat.label}
                      </Text>
                    </WaterButton>
                  </View>
                ))}
              </View>
            </View>
          </ScrollView>
        ) : !hasResults ? (
          <EmptyState
            icon={<Music size={36} color={colors.textSecondary} />}
            title="No Results"
            subtitle={`No songs, albums, or artists matching "${query}".`}
          />
        ) : (
          <FlatList
            data={filteredSongs}
            keyExtractor={item => item.id}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              paddingBottom: insets.bottom + spacing.floatingBottomClearance,
            }}
            onScroll={scrollNav?.handleScroll}
            scrollEventThrottle={16}
            ListHeaderComponent={
              <View style={styles.resultsHeader}>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.horizontalList}
                >
                  {SEARCH_SUGGESTIONS.map(tag => (
                    <WaterButton
                      key={tag}
                      onPress={() => setQuery(tag)}
                      style={[
                        styles.suggestionChip,
                        {
                          backgroundColor: colors.glassFill,
                          borderColor: colors.glassBorderDim,
                        },
                      ]}
                    >
                      <Text style={[styles.suggestionText, { color: colors.textSecondary }]}>
                        {tag}
                      </Text>
                    </WaterButton>
                  ))}
                </ScrollView>

                {filteredAlbums.length > 0 && (
                  <View style={styles.resultSection}>
                    <SectionHeader title="Albums" count={filteredAlbums.length} />
                    <FlatList
                      horizontal
                      data={filteredAlbums}
                      keyExtractor={a => a.id}
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.horizontalList}
                      renderItem={({ item }) => (
                        <AlbumCard
                          album={item}
                          size={144}
                          onPress={() => {
                            recordSearchTerm(query);
                            navigation.navigate('AlbumDetail', {
                              albumId: item.id,
                              title: item.title,
                            });
                          }}
                        />
                      )}
                    />
                  </View>
                )}

                {filteredArtists.length > 0 && (
                  <View style={styles.resultSection}>
                    <SectionHeader title="Artists" count={filteredArtists.length} />
                    <FlatList
                      horizontal
                      data={filteredArtists}
                      keyExtractor={a => a.id}
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.horizontalList}
                      renderItem={({ item }) => (
                        <ArtistCard
                          artist={item}
                          size={88}
                          onPress={() => {
                            recordSearchTerm(query);
                            navigation.navigate('ArtistDetail', {
                              artistId: item.id,
                              name: item.name,
                            });
                          }}
                        />
                      )}
                    />
                  </View>
                )}

                {filteredSongs.length > 0 && (
                  <SectionHeader title="Songs" count={filteredSongs.length} />
                )}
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
        )}
      </Animated.View>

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
          if (!selectedSong) {
            dispatch(addPlaylist(pl));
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
  pinnedHeader: {
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: spacing.xs,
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
  bodyWrap: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: spacing.sm,
    gap: spacing.sectionGap,
  },
  block: {
    gap: spacing.xs,
  },
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screenPadding,
  },
  recentTap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.cardGap,
    paddingVertical: spacing.sm,
  },
  recentText: {
    ...typography.body,
  },
  recentClearBtn: {
    width: glassTokens.minTouchSize,
    height: glassTokens.minTouchSize,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
  },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing.screenPadding - spacing.xs,
  },
  catCell: {
    width: '50%',
    padding: spacing.xs + 2,
  },
  catCard: {
    borderRadius: radii.card,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm + 4,
  },
  catBadge: {
    width: 36,
    height: 36,
    borderRadius: radii.thumbnail,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catLabel: {
    ...typography.headline,
  },
  resultsHeader: {
    gap: spacing.cardGap,
    paddingTop: spacing.xs,
  },
  resultSection: {
    gap: spacing.xs,
  },
  horizontalList: {
    paddingHorizontal: spacing.screenPadding,
  },
  suggestionChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    borderWidth: 1,
    marginRight: spacing.sm,
  },
  suggestionText: {
    ...typography.caption,
  },
});

export default SearchScreen;
