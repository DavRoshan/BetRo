import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
} from 'react-native';
import { Play, Shuffle, Folder as FolderIcon } from 'lucide-react-native';
import { useTheme } from '../../theme/useTheme';
import { Song } from '../../types';
import databaseService from '../../database/databaseService';
import audioService from '../../features/audio/audioService';
import { useAppDispatch, useAppSelector } from '../../store';
import { setCurrentSong, setIsPlaying, setQueue, setShuffle } from '../../store/slices/playerSlice';
import { toggleSongFavoriteInState } from '../../store/slices/librarySlice';
import ArtworkBackground from '../../components/common/ArtworkBackground';
import WaterButton from '../../components/common/WaterButton';
import Header from '../../components/common/Header';
import SongItemCard from '../../components/cards/SongItemCard';
import SongOptionsModal from '../../components/modals/SongOptionsModal';
import AddToPlaylistModal from '../../components/modals/AddToPlaylistModal';

export const FolderDetailScreen = ({ route, navigation }: any) => {
  const { folderPath, folderName } = route.params;
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const currentSong = useAppSelector(state => state.player.currentSong);
  const isPlaying = useAppSelector(state => state.player.isPlaying);
  const playlists = useAppSelector(state => state.playlists.playlists);

  const [folderSongs, setFolderSongs] = useState<Song[]>([]);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [optionsModalVisible, setOptionsModalVisible] = useState(false);
  const [addToPlaylistModalVisible, setAddToPlaylistModalVisible] = useState(false);

  useEffect(() => {
    const load = async () => {
      const list = await databaseService.getSongsByFolder(folderPath);
      setFolderSongs(list);
    };
    load();
  }, [folderPath]);

  const handlePlaySong = async (song: Song) => {
    dispatch(setCurrentSong(song));
    dispatch(setIsPlaying(true));
    dispatch(setQueue({ songs: folderSongs, startIndex: folderSongs.findIndex(s => s.id === song.id) }));
    await audioService.playSong(song, folderSongs);
  };

  const handleShuffle = async () => {
    if (folderSongs.length === 0) {return;}
    const randomIndex = Math.floor(Math.random() * folderSongs.length);
    await audioService.setShuffleEnabled(true);
    dispatch(setShuffle(true));
    await handlePlaySong(folderSongs[randomIndex]);
  };

  const handleToggleFavorite = async (song: Song) => {
    await databaseService.toggleFavorite(song.id);
    dispatch(toggleSongFavoriteInState(song.id));
  };

  const firstArtwork = folderSongs.find(s => s.artworkUri)?.artworkUri;

  return (
    <ArtworkBackground artworkUri={firstArtwork || currentSong?.artworkUri} style={styles.container}>
      <Header title="" showBack onBack={() => navigation.goBack()} />

      <FlatList
        data={folderSongs}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.headerComponent}>
            <View
              style={[
                styles.iconCircle,
                {
                  backgroundColor: colors.secondaryGlow,
                  borderColor: colors.glassBorder,
                },
              ]}
            >
              <FolderIcon size={48} color={colors.secondary} />
            </View>

            <Text style={[styles.folderName, { color: colors.textPrimary }]}>{folderName}</Text>
            <Text style={[styles.pathText, { color: colors.textMuted }]} numberOfLines={2}>
              {folderPath}
            </Text>
            <Text style={[styles.meta, { color: colors.primaryLight }]}>
              {folderSongs.length} {folderSongs.length === 1 ? 'song' : 'songs'}
            </Text>

            <View style={styles.buttonRow}>
              <WaterButton
                onPress={() => folderSongs.length > 0 && handlePlaySong(folderSongs[0])}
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
            </View>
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
  iconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    marginBottom: 16,
  },
  folderName: {
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },
  pathText: {
    fontSize: 11,
    marginTop: 4,
    textAlign: 'center',
  },
  meta: {
    fontSize: 13,
    marginTop: 6,
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: 18,
    gap: 12,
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

export default FolderDetailScreen;
