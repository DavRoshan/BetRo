import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  PanResponder,
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import {
  ListMusic,
  Heart,
  Music,
  MessageSquareQuote,
  Volume2,
  Volume1,
  Radio,
  MoreHorizontal,
  Check,
  Moon,
  Sliders,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/useTheme';
import { glassTokens, radii, shadows, spacing, typography } from '../../theme/tokens';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  setIsPlaying,
  setRepeatModeAction,
  setShuffle,
} from '../../store/slices/playerSlice';
import { toggleSongFavoriteInState } from '../../store/slices/librarySlice';
import { setPlaylists } from '../../store/slices/playlistSlice';
import audioService from '../../features/audio/audioService';
import databaseService from '../../database/databaseService';
import ArtworkBackground from '../../components/common/ArtworkBackground';
import IconGlassButton from '../../components/common/IconGlassButton';
import PrimaryButton from '../../components/common/PrimaryButton';
import ProgressBar from '../../components/player/ProgressBar';
import PlayerControls from '../../components/player/PlayerControls';
import SleepTimerModal from '../../components/modals/SleepTimerModal';
import GlassBottomSheet from '../../components/modals/GlassBottomSheet';
import SongOptionsModal from '../../components/modals/SongOptionsModal';
import AddToPlaylistModal from '../../components/modals/AddToPlaylistModal';
import CreatePlaylistModal from '../../components/modals/CreatePlaylistModal';
import WaterButton from '../../components/common/WaterButton';

export const PlayerScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const { colors, reduceMotion, reduceTransparency } = useTheme();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const currentSong = useAppSelector(state => state.player.currentSong);
  const isPlaying = useAppSelector(state => state.player.isPlaying);
  const position = useAppSelector(state => state.player.position);
  const duration = useAppSelector(state => state.player.duration) || 1;
  const isShuffle = useAppSelector(state => state.player.shuffle);
  const repeatMode = useAppSelector(state => state.player.repeatMode);
  const playlists = useAppSelector(state => state.playlists.playlists);

  const [sleepTimerVisible, setSleepTimerVisible] = useState(false);
  const [outputSheetVisible, setOutputSheetVisible] = useState(false);
  const [optionsModalVisible, setOptionsModalVisible] = useState(false);
  const [addToPlaylistVisible, setAddToPlaylistVisible] = useState(false);
  const [createPlaylistVisible, setCreatePlaylistVisible] = useState(false);
  const [volume, setVolume] = useState(1);
  const [volWidth, setVolWidth] = useState(0);
  const busyRef = useRef(false);

  const artworkSize = Math.min(width * 0.78, height * 0.38, 320);
  const artworkScale = useRef(new Animated.Value(isPlaying ? 1 : 0.88)).current;

  useEffect(() => {
    if (reduceMotion) {
      artworkScale.setValue(isPlaying ? 1 : 0.88);
      return;
    }
    Animated.spring(artworkScale, {
      toValue: isPlaying ? 1 : 0.88,
      useNativeDriver: true,
      tension: glassTokens.springTension,
      friction: glassTokens.springFriction,
    }).start();
  }, [isPlaying, reduceMotion, artworkScale]);

  useEffect(() => {
    audioService.getVolume().then(v => setVolume(v));
  }, []);

  const dismissResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_evt, gesture) =>
          gesture.dy > 14 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
        onPanResponderRelease: (_evt, gesture) => {
          if (gesture.dy > 64) {
            navigation.goBack();
          }
        },
      }),
    [navigation]
  );

  if (!currentSong) {
    return (
      <ArtworkBackground style={styles.emptyContainer}>
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          No song is currently playing
        </Text>
        <PrimaryButton title="Back" onPress={() => navigation.goBack()} />
      </ArtworkBackground>
    );
  }

  const handlePlayPause = async () => {
    if (busyRef.current) {
      return;
    }
    busyRef.current = true;
    try {
      if (isPlaying) {
        await audioService.pause();
        dispatch(setIsPlaying(false));
      } else {
        await audioService.play();
        dispatch(setIsPlaying(true));
      }
    } finally {
      busyRef.current = false;
    }
  };

  const handleNext = async () => {
    if (busyRef.current) {
      return;
    }
    busyRef.current = true;
    try {
      await audioService.skipToNext();
    } finally {
      busyRef.current = false;
    }
  };

  const handlePrevious = async () => {
    if (busyRef.current) {
      return;
    }
    busyRef.current = true;
    try {
      await audioService.skipToPrevious();
    } finally {
      busyRef.current = false;
    }
  };

  const handleToggleShuffle = async () => {
    const nextVal = await audioService.toggleShuffle();
    dispatch(setShuffle(nextVal));
  };

  const handleCycleRepeat = async () => {
    const modes: ('off' | 'all' | 'one')[] = ['off', 'all', 'one'];
    const nextIdx = (modes.indexOf(repeatMode) + 1) % modes.length;
    const nextMode = modes[nextIdx];
    await audioService.setRepeatMode(nextMode);
    dispatch(setRepeatModeAction(nextMode));
  };

  const handleToggleFavorite = async () => {
    await databaseService.toggleFavorite(currentSong.id);
    dispatch(toggleSongFavoriteInState(currentSong.id));
  };

  const handleSeek = async (seconds: number) => {
    await audioService.seekTo(seconds);
  };

  const handleVolumePress = async (event: any) => {
    if (volWidth > 0) {
      const ratio = Math.max(0, Math.min(1, event.nativeEvent.locationX / volWidth));
      setVolume(ratio);
      await audioService.setVolume(ratio);
    }
  };

  return (
    <ArtworkBackground artworkUri={currentSong.artworkUri} style={styles.container}>
      <View
        style={[
          styles.inner,
          {
            paddingTop: insets.top + spacing.sm,
            paddingBottom: insets.bottom + spacing.md,
          },
        ]}
      >
        {/* 2. Drag Handle (swipe down to dismiss) */}
        <View {...dismissResponder.panHandlers} style={styles.dragZone}>
          <View style={[styles.dragHandle, { backgroundColor: colors.textTertiary }]} />
        </View>

        {/* 3. Large Artwork (~80% width, radius 20, shadow, 100% playing / 88% paused) */}
        <View style={styles.artworkSection}>
          <Animated.View
            style={[
              styles.artworkFrame,
              shadows.artwork,
              {
                width: artworkSize,
                height: artworkSize,
                backgroundColor: reduceTransparency
                  ? colors.backgroundElevated
                  : colors.glassFill,
                borderTopColor: colors.glassBorderLight,
                borderLeftColor: colors.glassBorderLight,
                borderRightColor: colors.glassBorderDim,
                borderBottomColor: colors.glassBorderDim,
                transform: [{ scale: artworkScale }],
              },
            ]}
          >
            {currentSong.artworkUri ? (
              <Image
                source={{ uri: currentSong.artworkUri }}
                style={styles.artworkImage}
                resizeMode="contain"
              />
            ) : (
              <View style={styles.placeholderArtwork}>
                <Music size={72} color={colors.textSecondary} />
              </View>
            )}
          </Animated.View>
        </View>

        {/* 4. Title (22 bold) + Artist (17 textSecondary) + Favorite & More IconGlassButtons */}
        <View style={styles.metaRow}>
          <View style={styles.titleArtistBox}>
            <Text style={[styles.songTitle, { color: colors.textPrimary }]} numberOfLines={1}>
              {currentSong.title}
            </Text>
            <Text style={[styles.artistName, { color: colors.textSecondary }]} numberOfLines={1}>
              {currentSong.artist}
            </Text>
          </View>
          <View style={styles.metaActions}>
            <IconGlassButton
              onPress={handleToggleFavorite}
              active={currentSong.isFavorite}
              accessibilityLabel="Toggle favorite"
              icon={
                <Heart
                  size={20}
                  color={currentSong.isFavorite ? colors.accent : colors.textPrimary}
                  fill={currentSong.isFavorite ? colors.accent : 'transparent'}
                />
              }
            />
            <IconGlassButton
              onPress={() => setOptionsModalVisible(true)}
              accessibilityLabel="More song options"
              icon={<MoreHorizontal size={20} color={colors.textPrimary} />}
            />
          </View>
        </View>

        {/* 5. Scrubber (4px -> 8px on drag, accent fill, elapsed & remaining) */}
        <ProgressBar
          position={position}
          duration={duration}
          isPlaying={isPlaying}
          onSeek={handleSeek}
        />

        {/* 6. Playback Controls */}
        <PlayerControls
          isPlaying={isPlaying}
          isShuffle={isShuffle}
          repeatMode={repeatMode}
          onPlayPause={handlePlayPause}
          onNext={handleNext}
          onPrevious={handlePrevious}
          onToggleShuffle={handleToggleShuffle}
          onCycleRepeat={handleCycleRepeat}
        />

        {/* 7. Volume Slider */}
        <View style={styles.volumeRow}>
          <Volume1 size={18} color={colors.textSecondary} />
          <TouchableOpacity
            activeOpacity={1}
            onPress={handleVolumePress}
            onLayout={e => setVolWidth(e.nativeEvent.layout.width)}
            style={styles.volumeTouch}
          >
            <View style={[styles.volumeTrack, { backgroundColor: colors.playerProgressTrack }]}>
              <View
                style={[
                  styles.volumeFill,
                  { width: `${Math.round(volume * 100)}%`, backgroundColor: colors.textPrimary },
                ]}
              />
            </View>
          </TouchableOpacity>
          <Volume2 size={18} color={colors.textSecondary} />
        </View>

        {/* 8. Bottom Row of IconGlassButtons: Lyrics, Output, Queue */}
        <View style={styles.bottomRow}>
          <IconGlassButton
            onPress={() => navigation.navigate('Lyrics')}
            accessibilityLabel="Lyrics"
            icon={<MessageSquareQuote size={20} color={colors.textPrimary} />}
          />
          <IconGlassButton
            onPress={() => setOutputSheetVisible(true)}
            accessibilityLabel="Audio Output"
            icon={<Radio size={20} color={colors.textPrimary} />}
          />
          <IconGlassButton
            onPress={() => navigation.navigate('Equalizer')}
            accessibilityLabel="Equalizer"
            icon={<Sliders size={20} color={colors.textPrimary} />}
          />
          <IconGlassButton
            onPress={() => setSleepTimerVisible(true)}
            accessibilityLabel="Sleep Timer"
            icon={<Moon size={20} color={colors.textPrimary} />}
          />
          <IconGlassButton
            onPress={() => navigation.navigate('Queue')}
            accessibilityLabel="Queue"
            icon={<ListMusic size={20} color={colors.textPrimary} />}
          />
        </View>
      </View>

      <SleepTimerModal
        visible={sleepTimerVisible}
        onClose={() => setSleepTimerVisible(false)}
      />

      <GlassBottomSheet
        visible={outputSheetVisible}
        onClose={() => setOutputSheetVisible(false)}
      >
        <Text style={[styles.sheetTitle, { color: colors.textPrimary }]}>Audio Output</Text>
        <WaterButton
          onPress={() => setOutputSheetVisible(false)}
          style={[styles.outputRow, { backgroundColor: colors.glassFill }]}
        >
          <Radio size={20} color={colors.accent} />
          <View style={styles.outputMeta}>
            <Text style={[styles.outputName, { color: colors.textPrimary }]}>
              This Device
            </Text>
            <Text style={[styles.outputSub, { color: colors.textSecondary }]}>
              Active playback route
            </Text>
          </View>
          <Check size={18} color={colors.accent} />
        </WaterButton>
      </GlassBottomSheet>

      <SongOptionsModal
        visible={optionsModalVisible}
        song={currentSong}
        onClose={() => setOptionsModalVisible(false)}
        onPlayNext={() => audioService.playNext(currentSong)}
        onAddToQueue={() => audioService.addToQueue(currentSong)}
        onAddToPlaylist={() => setAddToPlaylistVisible(true)}
        onToggleFavorite={handleToggleFavorite}
        onGoToAlbum={() =>
          navigation.navigate('AlbumDetail', {
            albumId: currentSong.albumId || currentSong.album,
            title: currentSong.album,
          })
        }
        onGoToArtist={() =>
          navigation.navigate('ArtistDetail', {
            artistId: currentSong.artistId || currentSong.artist,
            name: currentSong.artist,
          })
        }
      />

      <AddToPlaylistModal
        visible={addToPlaylistVisible}
        song={currentSong}
        playlists={playlists}
        onClose={() => setAddToPlaylistVisible(false)}
        onSelectPlaylist={async pid => {
          await databaseService.addSongToPlaylist(pid, currentSong.id);
          dispatch(setPlaylists(await databaseService.getAllPlaylists()));
        }}
        onCreateNewPlaylist={() => setCreatePlaylistVisible(true)}
      />

      <CreatePlaylistModal
        visible={createPlaylistVisible}
        onClose={() => setCreatePlaylistVisible(false)}
        onCreate={async plName => {
          const pl = await databaseService.createPlaylist(plName);
          await databaseService.addSongToPlaylist(pl.id, currentSong.id);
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
  inner: {
    flex: 1,
    justifyContent: 'space-between',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  emptyText: {
    ...typography.headline,
  },
  dragZone: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  dragHandle: {
    width: 40,
    height: 5,
    borderRadius: radii.pill,
  },
  artworkSection: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  artworkFrame: {
    borderRadius: radii.artwork,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  artworkImage: {
    width: '100%',
    height: '100%',
  },
  placeholderArtwork: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screenPadding,
    marginBottom: spacing.sm,
  },
  titleArtistBox: {
    flex: 1,
    marginRight: spacing.cardGap,
  },
  songTitle: {
    ...typography.title,
    fontWeight: '700',
  },
  artistName: {
    ...typography.headline,
    fontWeight: '400',
    marginTop: 2,
  },
  metaActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  volumeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.screenPadding,
    gap: spacing.cardGap,
  },
  volumeTouch: {
    flex: 1,
    height: 36,
    justifyContent: 'center',
  },
  volumeTrack: {
    height: 4,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  volumeFill: {
    height: '100%',
    borderRadius: radii.pill,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: spacing.screenPadding,
    paddingTop: spacing.xs,
  },
  sheetTitle: {
    ...typography.title,
    marginBottom: spacing.md,
  },
  outputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radii.md,
    gap: spacing.cardGap,
  },
  outputMeta: {
    flex: 1,
  },
  outputName: {
    ...typography.headline,
  },
  outputSub: {
    ...typography.caption,
  },
});

export default PlayerScreen;
