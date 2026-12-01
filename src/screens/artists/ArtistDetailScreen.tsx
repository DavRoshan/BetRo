import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Image } from 'react-native';
import { Play, Shuffle, Mic2 } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/useTheme';
import { radii, shadows, spacing, typography } from '../../theme/tokens';
import { Song } from '../../types';
import databaseService from '../../database/databaseService';
import audioService from '../../features/audio/audioService';
import { useAppDispatch, useAppSelector } from '../../store';
import { setCurrentSong, setIsPlaying, setQueue, setShuffle } from '../../store/slices/playerSlice';
import { toggleSongFavoriteInState } from '../../store/slices/librarySlice';
import { setPlaylists } from '../../store/slices/playlistSlice';
import ArtworkBackground from '../../components/common/ArtworkBackground';
import StitchTopBar from '../../components/common/StitchTopBar';
import PrimaryButton from '../../components/common/PrimaryButton';
import GlassButton from '../../components/common/GlassButton';
import SongItemCard from '../../components/cards/SongItemCard';
import SongOptionsModal from '../../components/modals/SongOptionsModal';
import AddToPlaylistModal from '../../components/modals/AddToPlaylistModal';
import CreatePlaylistModal from '../../components/modals/CreatePlaylistModal';

export const ArtistDetailScreen = ({ route, navigation }: any) => {
  const { name } = route.params;
  const dispatch = useAppDispatch();
  const { colors, reduceTransparency } = useTheme();
  const insets = useSafeAreaInsets();
  const currentSong = useAppSelector(state => state.player.currentSong);
  const isPlaying = useAppSelector(state => state.player.isPlaying);
  const playlists = useAppSelector(state => state.playlists.playlists);

  const [artistSongs, setArtistSongs] = useState<Song[]>([]);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [optionsModalVisible, setOptionsModalVisible] = useState(false);
  const [addToPlaylistModalVisible, setAddToPlaylistModalVisible] = useState(false);
  const [createPlaylistModalVisible, setCreatePlaylistModalVisible] = useState(false);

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
    dispatch(
      setQueue({
        songs: artistSongs,
        startIndex: Math.max(0, artistSongs.findIndex(s => s.id === song.id)),
      })
    );
    await audioService.playSong(song, artistSongs);
  };

  const handleShuffle = async () => {
    if (artistSongs.length === 0) {
      return;
    }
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
      <StitchTopBar
        title="Artist"
        showBack
        onBack={() => navigation.goBack()}
        onQueuePress={() => navigation.navigate('Queue')}
        onAppearancePress={() => navigation.navigate('Appearance')}
      />

      <FlatList
        data={artistSongs}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: insets.bottom + spacing.floatingBottomClearance,
        }}
        ListHeaderComponent={
          <View style={styles.headerComponent}>
            <View
              style={[
                styles.avatarContainer,
                shadows.artwork,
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
              {firstArtwork ? (
                <Image source={{ uri: firstArtwork }} style={styles.avatar} />
              ) : (
                <Mic2 size={56} color={colors.textSecondary} />
              )}
            </View>

            <Text style={[styles.artistName, { color: colors.textPrimary }]}>{name}</Text>
            <Text style={[styles.meta, { color: colors.textSecondary }]}>
              {artistSongs.length} {artistSongs.length === 1 ? 'song' : 'songs'}
            </Text>

            <View style={styles.buttonRow}>
              <PrimaryButton
                title="Play"
                icon={<Play size={18} color={colors.textPrimary} fill={colors.textPrimary} />}
                onPress={() => artistSongs.length > 0 && handlePlaySong(artistSongs[0])}
                style={styles.mainBtn}
              />
              <GlassButton onPress={handleShuffle} style={styles.mainBtn}>
                <Shuffle size={18} color={colors.textPrimary} />
                <Text style={[styles.shuffleText, { color: colors.textPrimary }]}>
                  Shuffle
                </Text>
              </GlassButton>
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
            dispatch(setPlaylists(await databaseService.getAllPlaylists()));
          }
        }}
        onCreateNewPlaylist={() => setCreatePlaylistModalVisible(true)}
      />

      <CreatePlaylistModal
        visible={createPlaylistModalVisible}
        onClose={() => setCreatePlaylistModalVisible(false)}
        onCreate={async plName => {
          const pl = await databaseService.createPlaylist(plName);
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
  headerComponent: {
    alignItems: 'center',
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: spacing.lg,
  },
  avatarContainer: {
    width: 180,
    height: 180,
    borderRadius: radii.pill,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  artistName: {
    ...typography.title,
    textAlign: 'center',
  },
  meta: {
    ...typography.caption,
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: spacing.cardGap,
    width: '100%',
  },
  mainBtn: {
    flex: 1,
    height: 48,
  },
  shuffleText: {
    ...typography.bodySemibold,
  },
});

export default ArtistDetailScreen;
