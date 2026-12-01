import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Image } from 'react-native';
import { Play, Shuffle, Disc3, Heart } from 'lucide-react-native';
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
import IconGlassButton from '../../components/common/IconGlassButton';
import SongItemCard from '../../components/cards/SongItemCard';
import { StaggerReveal } from '../../theme/motion';
import SongOptionsModal from '../../components/modals/SongOptionsModal';
import AddToPlaylistModal from '../../components/modals/AddToPlaylistModal';
import CreatePlaylistModal from '../../components/modals/CreatePlaylistModal';

export const AlbumDetailScreen = ({ route, navigation }: any) => {
  const { title } = route.params;
  const dispatch = useAppDispatch();
  const { colors, reduceTransparency } = useTheme();
  const insets = useSafeAreaInsets();
  const currentSong = useAppSelector(state => state.player.currentSong);
  const isPlaying = useAppSelector(state => state.player.isPlaying);
  const playlists = useAppSelector(state => state.playlists.playlists);

  const [albumSongs, setAlbumSongs] = useState<Song[]>([]);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [optionsModalVisible, setOptionsModalVisible] = useState(false);
  const [addToPlaylistModalVisible, setAddToPlaylistModalVisible] = useState(false);
  const [createPlaylistModalVisible, setCreatePlaylistModalVisible] = useState(false);

  useEffect(() => {
    const load = async () => {
      const list = await databaseService.getSongsByAlbum(title);
      setAlbumSongs(list);
    };
    load();
  }, [title]);

  const totalMinutes = useMemo(() => {
    const secs = albumSongs.reduce((acc, s) => acc + (s.duration || 0), 0);
    return Math.max(1, Math.round(secs / 60));
  }, [albumSongs]);

  const handlePlaySong = async (song: Song) => {
    dispatch(setCurrentSong(song));
    dispatch(setIsPlaying(true));
    dispatch(
      setQueue({
        songs: albumSongs,
        startIndex: Math.max(0, albumSongs.findIndex(s => s.id === song.id)),
      })
    );
    await audioService.playSong(song, albumSongs);
  };

  const handleShuffle = async () => {
    if (albumSongs.length === 0) {
      return;
    }
    const randomIndex = Math.floor(Math.random() * albumSongs.length);
    await audioService.setShuffleEnabled(true);
    dispatch(setShuffle(true));
    await handlePlaySong(albumSongs[randomIndex]);
  };

  const handleToggleFavorite = async (song: Song) => {
    await databaseService.toggleFavorite(song.id);
    dispatch(toggleSongFavoriteInState(song.id));
  };

  const firstArtwork = albumSongs.find(s => s.artworkUri)?.artworkUri;
  const artistName = albumSongs[0]?.artist || 'Unknown Artist';

  return (
    <ArtworkBackground artworkUri={firstArtwork} style={styles.container}>
      <StitchTopBar
        title="Album Detail"
        showBack
        onBack={() => navigation.goBack()}
        onQueuePress={() => navigation.navigate('Queue')}
        onAppearancePress={() => navigation.navigate('Appearance')}
      />

      <FlatList
        data={albumSongs}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: insets.bottom + spacing.floatingBottomClearance,
        }}
        ListHeaderComponent={
          <View style={styles.headerComponent}>
            <View
              style={[
                styles.artworkContainer,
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
                <Image
                  source={{ uri: firstArtwork }}
                  style={styles.artwork}
                  resizeMode="contain"
                />
              ) : (
                <Disc3 size={64} color={colors.textSecondary} />
              )}
            </View>

            <Text style={[styles.albumTitle, { color: colors.textPrimary }]}>{title}</Text>
            <Text style={[styles.albumArtist, { color: colors.accent }]}>{artistName}</Text>
            <View style={styles.metaBadgeRow}>
              <Text style={[styles.albumMeta, { color: colors.textSecondary }]}>
                Album • {albumSongs.length} {albumSongs.length === 1 ? 'track' : 'tracks'}
              </Text>
              <View
                style={[
                  styles.metaBadge,
                  {
                    backgroundColor: colors.glassFill,
                    borderColor: colors.glassBorderDim,
                  },
                ]}
              >
                <Text style={[styles.metaBadgeText, { color: colors.textSecondary }]}>
                  LOSSLESS
                </Text>
              </View>
              <View
                style={[
                  styles.metaBadge,
                  {
                    backgroundColor: colors.glassFill,
                    borderColor: colors.glassBorderDim,
                  },
                ]}
              >
                <Text style={[styles.metaBadgeText, { color: colors.textSecondary }]}>
                  SPATIAL
                </Text>
              </View>
            </View>

            <View style={styles.buttonRow}>
              <PrimaryButton
                title="Play"
                inverted
                icon={<Play size={18} color={colors.background} fill={colors.background} />}
                onPress={() => albumSongs.length > 0 && handlePlaySong(albumSongs[0])}
                style={styles.mainBtn}
              />
              <GlassButton onPress={handleShuffle} style={styles.mainBtn}>
                <Shuffle size={18} color={colors.textPrimary} />
                <Text style={[styles.shuffleText, { color: colors.textPrimary }]}>
                  Shuffle
                </Text>
              </GlassButton>
              <IconGlassButton
                onPress={() => albumSongs[0] && handleToggleFavorite(albumSongs[0])}
                active={Boolean(albumSongs[0]?.isFavorite)}
                accessibilityLabel="Favorite album"
                icon={
                  <Heart
                    size={20}
                    color={albumSongs[0]?.isFavorite ? colors.accent : colors.textPrimary}
                    fill={albumSongs[0]?.isFavorite ? colors.accent : 'transparent'}
                  />
                }
              />
            </View>

            <View style={styles.tracksHeaderRow}>
              <Text style={[styles.tracksHeaderLabel, { color: colors.textTertiary }]}>
                TRACKS ({albumSongs.length})
              </Text>
              <Text style={[styles.tracksHeaderLabel, { color: colors.textTertiary }]}>
                {totalMinutes} min
              </Text>
            </View>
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
  headerComponent: {
    alignItems: 'center',
    paddingTop: spacing.md,
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: spacing.sm,
  },
  artworkContainer: {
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
  albumTitle: {
    ...typography.title,
    textAlign: 'center',
  },
  albumArtist: {
    ...typography.headline,
    marginTop: spacing.xs,
  },
  metaBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  albumMeta: {
    ...typography.caption,
  },
  metaBadge: {
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: 2,
    borderRadius: radii.thumbnail,
    borderWidth: 1,
  },
  metaBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  tracksHeaderRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
  },
  tracksHeaderLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  buttonRow: {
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

export default AlbumDetailScreen;
