import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
} from 'react-native';
import { Play, Shuffle, Mic2 } from 'lucide-react-native';
import { useTheme } from '../../theme/useTheme';
import { Song } from '../../types';
import databaseService from '../../database/databaseService';
import audioService from '../../features/audio/audioService';
import { useAppDispatch, useAppSelector } from '../../store';
import { setCurrentSong, setIsPlaying, setQueue, setShuffle } from '../../store/slices/playerSlice';
import { toggleSongFavoriteInState } from '../../store/slices/librarySlice';
import ArtworkBackground from '../../components/common/ArtworkBackground';
import WaterButton from '../../components/common/WaterButton';
import GlassCard from '../../components/common/GlassCard';
import Header from '../../components/common/Header';
import SongItemCard from '../../components/cards/SongItemCard';
import SongOptionsModal from '../../components/modals/SongOptionsModal';
import AddToPlaylistModal from '../../components/modals/AddToPlaylistModal';

export const ArtistDetailScreen = ({ route, navigation }: any) => {
  const { name } = route.params;
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const currentSong = useAppSelector(state => state.player.currentSong);
  const isPlaying = useAppSelector(state => state.player.isPlaying);
  const playlists = useAppSelector(state => state.playlists.playlists);

  const [artistSongs, setArtistSongs] = useState<Song[]>([]);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [optionsModalVisible, setOptionsModalVisible] = useState(false);
  const [addToPlaylistModalVisible, setAddToPlaylistModalVisible] = useState(false);

  useEffect(() => {
    const load = async () => {
      const list = await databaseService.getSongsByArtist(name);
      setArtistSongs(list);
    };
    load();
  }, [name]);

  const handlePlaySong = async (song: Song) => {
    dispatch(setCurrentSong(song));
    dispatch(setIsPlaying(true));
    dispatch(setQueue({ songs: artistSongs, startIndex: artistSongs.findIndex(s => s.id === song.id) }));
    await audioService.playSong(song, artistSongs);
  };

  const handleShuffle = async () => {
    if (artistSongs.length === 0) {return;}
    const randomIndex = Math.floor(Math.random() * artistSongs.length);
    await audioService.setShuffleEnabled(true);
    dispatch(setShuffle(true));
    await handlePlaySong(artistSongs[randomIndex]);
  };

  const handleToggleFavorite = async (song: Song) => {
    await databaseService.toggleFavorite(song.id);
    dispatch(toggleSongFavoriteInState(song.id));
  };

  const firstArtwork = artistSongs.find(s => s.artworkUri)?.artworkUri;

  return (
    <ArtworkBackground artworkUri={firstArtwork} style={styles.container}>
      <Header title="" showBack onBack={() => navigation.goBack()} />

      <FlatList
        data={artistSongs}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.headerComponent}>
            <View
              style={[
                styles.avatarContainer,
                {
                  backgroundColor: colors.glassBackground,
                  borderColor: colors.glassBorder,
                },
              ]}
            >
              {firstArtwork ? (
                <Image source={{ uri: firstArtwork }} style={styles.avatar} />
              ) : (
                <View style={styles.placeholderAvatar}>
                  <Mic2 size={54} color={colors.secondary} />
                </View>
              )}
            </View>

            <Text style={[styles.artistName, { color: colors.textPrimary }]}>{name}</Text>
            <Text style={[styles.meta, { color: colors.secondary }]}>
              {artistSongs.length} {artistSongs.length === 1 ? 'song' : 'songs'}
            </Text>

            <GlassCard style={styles.buttonRow}>
              <WaterButton
                onPress={() => artistSongs.length > 0 && handlePlaySong(artistSongs[0])}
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
            </GlassCard>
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
  avatarContainer: {
    width: 150,
    height: 150,
    borderRadius: 75,
    overflow: 'hidden',
    borderWidth: 2,
    marginBottom: 16,
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  placeholderAvatar: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  artistName: {
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },
  meta: {
    fontSize: 13,
    marginTop: 4,
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: 18,
    padding: 8,
    borderRadius: 28,
    gap: 10,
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

export default ArtistDetailScreen;
