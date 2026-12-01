import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Image } from 'react-native';
import { Play, Shuffle, ListMusic, Trash2, Heart } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/useTheme';
import { radii, shadows, spacing, typography } from '../../theme/tokens';
import { Song } from '../../types';
import databaseService from '../../database/databaseService';
import audioService from '../../features/audio/audioService';
import { useAppDispatch, useAppSelector } from '../../store';
import { setCurrentSong, setIsPlaying, setQueue, setShuffle } from '../../store/slices/playerSlice';
import { toggleSongFavoriteInState } from '../../store/slices/librarySlice';
import { removePlaylist, setPlaylists } from '../../store/slices/playlistSlice';
import ArtworkBackground from '../../components/common/ArtworkBackground';
import StitchTopBar from '../../components/common/StitchTopBar';
import PrimaryButton from '../../components/common/PrimaryButton';
import GlassButton from '../../components/common/GlassButton';
import IconGlassButton from '../../components/common/IconGlassButton';
import SongItemCard from '../../components/cards/SongItemCard';
import { StaggerReveal } from '../../theme/motion';
import EmptyState from '../../components/common/EmptyState';
import SongOptionsModal from '../../components/modals/SongOptionsModal';
import AddToPlaylistModal from '../../components/modals/AddToPlaylistModal';
import CreatePlaylistModal from '../../components/modals/CreatePlaylistModal';

export const PlaylistDetailScreen = ({ route, navigation }: any) => {
  const { playlistId, name } = route.params;
  const dispatch = useAppDispatch();
  const { colors, reduceTransparency } = useTheme();
  const insets = useSafeAreaInsets();
  const currentSong = useAppSelector(state => state.player.currentSong);
  const isPlaying = useAppSelector(state => state.player.isPlaying);
  const playlists = useAppSelector(state => state.playlists.playlists);

  const [playlistSongs, setPlaylistSongs] = useState<Song[]>([]);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [optionsModalVisible, setOptionsModalVisible] = useState(false);
  const [addToPlaylistModalVisible, setAddToPlaylistModalVisible] = useState(false);
  const [createPlaylistModalVisible, setCreatePlaylistModalVisible] = useState(false);

  useEffect(() => {
    const load = async () => {
      const list = await databaseService.getPlaylistSongs(playlistId);
      setPlaylistSongs(list);
    };
    load();
  }, [playlistId]);

  const totalMinutes = useMemo(() => {
    const totalSecs = playlistSongs.reduce((sum, s) => sum + (s.duration || 0), 0);
    return Math.max(1, Math.round(totalSecs / 60));
  }, [playlistSongs]);

  const coverArt = playlistSongs.find(s => s.artworkUri)?.artworkUri;

  const handlePlaySong = async (song: Song) => {
    dispatch(setCurrentSong(song));
    dispatch(setIsPlaying(true));
    dispatch(
      setQueue({
        songs: playlistSongs,
        startIndex: Math.max(0, playlistSongs.findIndex(s => s.id === song.id)),
      })
    );
    await audioService.playSong(song, playlistSongs);
  };

  const handleShuffle = async () => {
    if (playlistSongs.length === 0) {
      return;
    }
    const randomIndex = Math.floor(Math.random() * playlistSongs.length);
    await audioService.setShuffleEnabled(true);
    dispatch(setShuffle(true));
    await handlePlaySong(playlistSongs[randomIndex]);
  };

  const handleDeletePlaylist = async () => {
    await databaseService.deletePlaylist(playlistId);
    dispatch(removePlaylist(playlistId));
    navigation.goBack();
  };

  const handleToggleFavorite = async (song: Song) => {
    await databaseService.toggleFavorite(song.id);
    dispatch(toggleSongFavoriteInState(song.id));
  };

  return (
    <ArtworkBackground artworkUri={coverArt} style={styles.container}>
      <StitchTopBar
        title="Playlist"
        showBack
        onBack={() => navigation.goBack()}
        onQueuePress={() => navigation.navigate('Queue')}
        onAppearancePress={() => navigation.navigate('Appearance')}
        rightExtra={
          <IconGlassButton
            onPress={handleDeletePlaylist}
            accessibilityLabel="Delete playlist"
            icon={<Trash2 size={20} color={colors.accent} />}
          />
        }
      />

      <FlatList
        data={playlistSongs}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: insets.bottom + spacing.floatingBottomClearance,
        }}
        ListHeaderComponent={
          <View style={styles.headerComponent}>
            <View
              style={[
                styles.artworkBox,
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
              {coverArt ? (
                <Image source={{ uri: coverArt }} style={styles.artwork} resizeMode="contain" />
              ) : (
                <ListMusic size={64} color={colors.textSecondary} />
              )}
            </View>

            <Text style={[styles.playlistName, { color: colors.textPrimary }]}>{name}</Text>
            <Text style={[styles.meta, { color: colors.textSecondary }]}>
              {playlistSongs.length} {playlistSongs.length === 1 ? 'song' : 'songs'}
              {playlistSongs.length > 0 ? ` • ${totalMinutes} min` : ''}
            </Text>

            {playlistSongs.length > 0 && (
              <View style={styles.actionRow}>
                <PrimaryButton
                  title="Play"
                  inverted
                  icon={<Play size={18} color={colors.background} fill={colors.background} />}
                  onPress={() => handlePlaySong(playlistSongs[0])}
                  style={styles.mainBtn}
                />
                <GlassButton onPress={handleShuffle} style={styles.mainBtn}>
                  <Shuffle size={18} color={colors.textPrimary} />
                  <Text style={[styles.shuffleText, { color: colors.textPrimary }]}>
                    Shuffle
                  </Text>
                </GlassButton>
                <IconGlassButton
                  onPress={() => playlistSongs[0] && handleToggleFavorite(playlistSongs[0])}
                  active={Boolean(playlistSongs[0]?.isFavorite)}
                  accessibilityLabel="Favorite first track"
                  icon={
                    <Heart
                      size={20}
                      color={playlistSongs[0]?.isFavorite ? colors.accent : colors.textPrimary}
                      fill={playlistSongs[0]?.isFavorite ? colors.accent : 'transparent'}
                    />
                  }
                />
              </View>
            )}
          </View>
        }
        renderItem={({ item, index }) => (
          <StaggerReveal index={index}>
            <SongItemCard
              song={item}
              trackNumber={index + 1}
              isActive={currentSong?.id === item.id}
              isPlaying={isPlaying}
              onPress={() => handlePlaySong(item)}
              onFavoritePress={() => handleToggleFavorite(item)}
              onOptionsPress={() => {
                setSelectedSong(item);
                setOptionsModalVisible(true);
              }}
            />
          </StaggerReveal>
        )}
        ListEmptyComponent={
          <EmptyState
            icon={<ListMusic size={36} color={colors.textSecondary} />}
            title="Playlist is Empty"
            subtitle="Add songs to this playlist from the library or player options menu."
          />
        }
      />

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
        onSelectPlaylist={async pid => {
          if (selectedSong) {
            await databaseService.addSongToPlaylist(pid, selectedSong.id);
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
  artworkBox: {
    width: 260,
    height: 260,
    borderRadius: radii.artwork,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  artwork: {
    width: '100%',
    height: '100%',
  },
  playlistName: {
    ...typography.title,
    textAlign: 'center',
  },
  meta: {
    ...typography.caption,
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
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

export default PlaylistDetailScreen;
