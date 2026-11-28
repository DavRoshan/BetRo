import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ScrollView,
} from 'react-native';
import { Music, Heart, Disc3, Mic2, ListMusic, Folder, Clock } from 'lucide-react-native';
import { useTheme } from '../../theme/useTheme';
import { useScrollNav } from '../../theme/scrollNavContext';
import { useAppDispatch, useAppSelector } from '../../store';
import { Song } from '../../types';
import audioService from '../../features/audio/audioService';
import databaseService from '../../database/databaseService';
import { setCurrentSong, setIsPlaying, setQueue } from '../../store/slices/playerSlice';
import { toggleSongFavoriteInState } from '../../store/slices/librarySlice';
import ArtworkBackground from '../../components/common/ArtworkBackground';
import WaterButton from '../../components/common/WaterButton';
import Header from '../../components/common/Header';
import SearchBar from '../../components/common/SearchBar';
import SectionHeader from '../../components/common/SectionHeader';
import SongItemCard from '../../components/cards/SongItemCard';
import AlbumCard from '../../components/cards/AlbumCard';
import ArtistCard from '../../components/cards/ArtistCard';
import EmptyState from '../../components/common/EmptyState';
import SongOptionsModal from '../../components/modals/SongOptionsModal';
import AddToPlaylistModal from '../../components/modals/AddToPlaylistModal';

const SEARCH_SUGGESTIONS = ['Remix', 'Chill', 'Bass', 'Acoustic', 'Beat', 'Love'];

export const SearchScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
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

  const q = query.trim().toLowerCase();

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
    if (!clean) {return;}
    setRecentSearches(prev => [clean, ...prev.filter(t => t !== clean)].slice(0, 6));
  };

  const handlePlaySong = async (song: Song) => {
    recordSearchTerm(query);
    dispatch(setCurrentSong(song));
    dispatch(setIsPlaying(true));
    dispatch(
      setQueue({
        songs: filteredSongs,
        startIndex: filteredSongs.findIndex(s => s.id === song.id),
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
      tint: 'rgba(250, 45, 85, 0.22)',
      border: 'rgba(250, 45, 85, 0.45)',
      icon: <Heart size={20} color="#FA2D55" fill="#FA2D55" />,
      onPress: () => navigation.navigate('LibraryTab'),
    },
    {
      label: 'Albums',
      tint: 'rgba(139, 92, 246, 0.22)',
      border: 'rgba(139, 92, 246, 0.45)',
      icon: <Disc3 size={20} color="#A78BFA" />,
      onPress: () => navigation.navigate('LibraryTab'),
    },
    {
      label: 'Artists',
      tint: 'rgba(14, 165, 233, 0.22)',
      border: 'rgba(14, 165, 233, 0.45)',
      icon: <Mic2 size={20} color="#38BDF8" />,
      onPress: () => navigation.navigate('LibraryTab'),
    },
    {
      label: 'Playlists',
      tint: 'rgba(236, 72, 153, 0.22)',
      border: 'rgba(236, 72, 153, 0.45)',
      icon: <ListMusic size={20} color="#F472B6" />,
      onPress: () => navigation.navigate('Playlists'),
    },
    {
      label: 'Folders',
      tint: 'rgba(16, 185, 129, 0.22)',
      border: 'rgba(16, 185, 129, 0.45)',
      icon: <Folder size={20} color="#34D399" />,
      onPress: () => navigation.navigate('LibraryTab'),
    },
    {
      label: 'Recently Added',
      tint: 'rgba(245, 158, 11, 0.22)',
      border: 'rgba(245, 158, 11, 0.45)',
      icon: <Clock size={20} color="#FBBF24" />,
      onPress: () => navigation.navigate('LibraryTab'),
    },
  ];

  const hasResults =
    filteredSongs.length > 0 || filteredAlbums.length > 0 || filteredArtists.length > 0;

  return (
    <ArtworkBackground artworkUri={currentSong?.artworkUri} style={styles.container}>
      <Header title="Search" subtitle="Songs, artists, albums & playlists" />
      <SearchBar
        value={query}
        onChangeText={setQuery}
        placeholder="Search songs, artists, albums..."
        onClear={() => setQuery('')}
      />

      {q.length === 0 ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          onScroll={scrollNav?.handleScroll}
          scrollEventThrottle={16}
        >
          {/* Recently Searched */}
          {recentSearches.length > 0 && (
            <View style={styles.block}>
              <SectionHeader
                title="Recently Searched"
                actionText="Clear"
                onActionPress={() => setRecentSearches([])}
              />
              <View style={styles.chipWrap}>
                {recentSearches.map(term => (
                  <WaterButton
                    key={term}
                    onPress={() => setQuery(term)}
                    style={[
                      styles.chip,
                      { backgroundColor: colors.glassBackground, borderColor: colors.glassBorder },
                    ]}
                  >
                    <Text style={[styles.chipText, { color: colors.textPrimary }]}>{term}</Text>
                  </WaterButton>
                ))}
              </View>
            </View>
          )}

          {/* Search Suggestions */}
          <View style={styles.block}>
            <SectionHeader title="Suggestions" />
            <View style={styles.chipWrap}>
              {SEARCH_SUGGESTIONS.map(tag => (
                <WaterButton
                  key={tag}
                  onPress={() => setQuery(tag)}
                  style={[
                    styles.chip,
                    { backgroundColor: colors.glassBackground, borderColor: colors.glassBorder },
                  ]}
                >
                  <Text style={[styles.chipText, { color: colors.textSecondary }]}>{tag}</Text>
                </WaterButton>
              ))}
            </View>
          </View>

          {/* Browse Categories */}
          <View style={styles.block}>
            <SectionHeader title="Browse Categories" />
            <View style={styles.catGrid}>
              {browseCategories.map(cat => (
                <View key={cat.label} style={styles.catCell}>
                  <WaterButton
                    onPress={cat.onPress}
                    style={[
                      styles.catCard,
                      { backgroundColor: cat.tint, borderColor: cat.border },
                    ]}
                  >
                    {cat.icon}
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
          icon={<Music size={42} color={colors.textMuted} />}
          title="No Results Found"
          subtitle={`We couldn't find any songs, albums, or artists matching "${query}".`}
        />
      ) : (
        <FlatList
          data={filteredSongs}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          onScroll={scrollNav?.handleScroll}
          scrollEventThrottle={16}
          ListHeaderComponent={
            <>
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
                        size={136}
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
                        size={84}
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
            </>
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
  scrollContent: {
    paddingBottom: 155,
  },
  block: {
    marginTop: 8,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    justifyContent: 'space-between',
    gap: 10,
  },
  catCell: {
    width: '48%',
  },
  catCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 22,
    borderWidth: 1,
    gap: 10,
  },
  catLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
  resultSection: {
    marginBottom: 8,
  },
  horizontalList: {
    paddingHorizontal: 16,
  },
  listContent: {
    paddingBottom: 155,
    paddingTop: 4,
  },
});

export default SearchScreen;
