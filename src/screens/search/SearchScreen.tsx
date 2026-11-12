import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  StatusBar,
} from 'react-native';
import { Search as SearchIcon, Music } from 'lucide-react-native';
import { colors } from '../../theme/colors';
import { useAppDispatch, useAppSelector } from '../../store';
import { Song } from '../../types';
import audioService from '../../features/audio/audioService';
import databaseService from '../../database/databaseService';
import { setCurrentSong, setIsPlaying, setQueue } from '../../store/slices/playerSlice';
import { toggleSongFavoriteInState } from '../../store/slices/librarySlice';
import Header from '../../components/common/Header';
import SearchBar from '../../components/common/SearchBar';
import SongItemCard from '../../components/cards/SongItemCard';
import EmptyState from '../../components/common/EmptyState';
import SongOptionsModal from '../../components/modals/SongOptionsModal';
import AddToPlaylistModal from '../../components/modals/AddToPlaylistModal';

export const SearchScreen = ({ navigation: _navigation }: any) => {
  const dispatch = useAppDispatch();
  const allSongs = useAppSelector(state => state.library.songs);
  const currentSong = useAppSelector(state => state.player.currentSong);
  const isPlaying = useAppSelector(state => state.player.isPlaying);
  const playlists = useAppSelector(state => state.playlists.playlists);

  const [query, setQuery] = useState('');
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [optionsModalVisible, setOptionsModalVisible] = useState(false);
  const [addToPlaylistModalVisible, setAddToPlaylistModalVisible] = useState(false);

  const filteredSongs = query.trim()
    ? allSongs.filter(
        s =>
          s.title.toLowerCase().includes(query.toLowerCase()) ||
          s.artist.toLowerCase().includes(query.toLowerCase()) ||
          s.album.toLowerCase().includes(query.toLowerCase())
      )
    : [];

  const handlePlaySong = async (song: Song) => {
    dispatch(setCurrentSong(song));
    dispatch(setIsPlaying(true));
    dispatch(setQueue({ songs: filteredSongs, startIndex: filteredSongs.findIndex(s => s.id === song.id) }));
    await audioService.playSong(song, filteredSongs);
  };

  const handleToggleFavorite = async (song: Song) => {
    await databaseService.toggleFavorite(song.id);
    dispatch(toggleSongFavoriteInState(song.id));
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <Header title="Search" subtitle="Find any offline song or artist" />
      <SearchBar
        value={query}
        onChangeText={setQuery}
        placeholder="Search songs, artists, albums..."
        onClear={() => setQuery('')}
      />

      {query.trim().length === 0 ? (
        <EmptyState
          icon={<SearchIcon size={42} color={colors.secondary} />}
          title="Search Your Music"
          subtitle="Type the name of a song, artist, or album to find it instantly in your local library."
        />
      ) : (
        <FlatList
          data={filteredSongs}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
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
          ListEmptyComponent={
            <EmptyState
              icon={<Music size={42} color={colors.textMuted} />}
              title="No Results Found"
              subtitle={`We couldn't find any songs matching "${query}".`}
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
  listContent: {
    paddingBottom: 110,
  },
});

export default SearchScreen;

