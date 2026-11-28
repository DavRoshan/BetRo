import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  PanResponder,
  View,
  Text,
  StyleSheet,
  Image,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import {
  ChevronDown,
  ListMusic,
  Sliders,
  Moon,
  Heart,
  Music,
  MessageSquareQuote,
  Volume2,
  Volume1,
  Radio,
  Check,
} from 'lucide-react-native';
import { useTheme } from '../../theme/useTheme';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  setIsPlaying,
  setRepeatModeAction,
  setShuffle,
} from '../../store/slices/playerSlice';
import { toggleSongFavoriteInState } from '../../store/slices/librarySlice';
import audioService from '../../features/audio/audioService';
import databaseService from '../../database/databaseService';
import ArtworkBackground from '../../components/common/ArtworkBackground';
import WaterButton from '../../components/common/WaterButton';
import ProgressBar from '../../components/player/ProgressBar';
import PlayerControls from '../../components/player/PlayerControls';
import WaterWaveVisualizer from '../../components/player/WaterWaveVisualizer';
import SleepTimerModal from '../../components/modals/SleepTimerModal';
import GlassBottomSheet from '../../components/modals/GlassBottomSheet';

const { width } = Dimensions.get('window');
const ARTWORK_SIZE = Math.min(width - 84, 285);

export const PlayerScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const currentSong = useAppSelector(state => state.player.currentSong);
  const isPlaying = useAppSelector(state => state.player.isPlaying);
  const position = useAppSelector(state => state.player.position);
  const duration = useAppSelector(state => state.player.duration) || 1;
  const isShuffle = useAppSelector(state => state.player.shuffle);
  const repeatMode = useAppSelector(state => state.player.repeatMode);
  const sleepTimer = useAppSelector(state => state.player.sleepTimer);

  const [sleepTimerVisible, setSleepTimerVisible] = useState(false);
  const [outputSheetVisible, setOutputSheetVisible] = useState(false);
  const [volume, setVolume] = useState(1);
  const [volWidth, setVolWidth] = useState(0);
  const artworkScale = useRef(new Animated.Value(isPlaying ? 1 : 0.92)).current;

  useEffect(() => {
    Animated.spring(artworkScale, {
      toValue: isPlaying ? 1 : 0.92,
      useNativeDriver: true,
      tension: 120,
      friction: 14,
    }).start();
  }, [isPlaying, artworkScale]);

  useEffect(() => {
    audioService.getVolume().then(v => setVolume(v));
  }, []);

  const dismissResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_evt, gesture) =>
          gesture.dy > 14 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
        onPanResponderRelease: (_evt, gesture) => {
          if (gesture.dy > 70) {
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
        <WaterButton
          onPress={() => navigation.goBack()}
          style={[styles.backBtn, { backgroundColor: colors.primary }]}
        >
          <Text style={styles.backBtnText}>Back</Text>
        </WaterButton>
      </ArtworkBackground>
    );
  }

  const handlePlayPause = async () => {
    if (isPlaying) {
      await audioService.pause();
      dispatch(setIsPlaying(false));
    } else {
      await audioService.play();
      dispatch(setIsPlaying(true));
    }
  };

  const handleNext = async () => {
    await audioService.skipToNext();
  };

  const handlePrevious = async () => {
    await audioService.skipToPrevious();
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
      {/* Apple Music Swipe-Down Drag Handle & Top Bar */}
      <View {...dismissResponder.panHandlers}>
        <View style={styles.dragHandleWrap}>
          <View style={[styles.dragHandle, { backgroundColor: colors.glassSpecular }]} />
        </View>

        {/* Top Glass Bar */}
        <View style={styles.topBar}>
        <WaterButton
          onPress={() => navigation.goBack()}
          style={[
            styles.iconCircle,
            {
              backgroundColor: colors.glassBackground,
              borderColor: colors.glassBorder,
            },
          ]}
        >
          <ChevronDown size={22} color={colors.textPrimary} />
        </WaterButton>

        <View style={styles.headerTitleContainer}>
          <Text style={[styles.playingFrom, { color: colors.textMuted }]}>NOW PLAYING</Text>
          <Text style={[styles.albumName, { color: colors.textPrimary }]} numberOfLines={1}>
            {currentSong.album || 'Local Music'}
          </Text>
        </View>

        <View style={styles.topActions}>
          <WaterButton
            onPress={() => setOutputSheetVisible(true)}
            style={[
              styles.iconCircle,
              styles.outputBtnSpacing,
              {
                backgroundColor: colors.glassBackground,
                borderColor: colors.glassBorder,
              },
            ]}
          >
            <Radio size={18} color={colors.textPrimary} />
          </WaterButton>
          <WaterButton
            onPress={() => setSleepTimerVisible(true)}
            style={[
              styles.iconCircle,
              {
                backgroundColor: sleepTimer.isActive
                  ? colors.secondaryGlow
                  : colors.glassBackground,
                borderColor: sleepTimer.isActive
                  ? colors.secondary
                  : colors.glassBorder,
              },
            ]}
          >
            <Moon
              size={18}
              color={sleepTimer.isActive ? colors.secondary : colors.textPrimary}
            />
          </WaterButton>
        </View>
      </View>
      </View>

      {/* Large Apple Music Liquid-Glass Artwork Card */}
      <View style={styles.artworkSection}>
        <Animated.View
          style={[
            styles.artworkFrame,
            {
              backgroundColor: colors.glassBackground,
              borderColor: colors.glassBorder,
              shadowColor: colors.primary,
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
            <View
              style={[
                styles.placeholderArtwork,
                { backgroundColor: colors.glassBackground },
              ]}
            >
              <Music size={72} color={colors.primaryLight} />
            </View>
          )}
        </Animated.View>
      </View>

      {/* Song Details & Water Favorite Button */}
      <View style={styles.metaSection}>
        <View style={styles.titleArtistBox}>
          <Text style={[styles.songTitle, { color: colors.textPrimary }]} numberOfLines={1}>
            {currentSong.title}
          </Text>
          <Text style={[styles.artistName, { color: colors.textSecondary }]} numberOfLines={1}>
            {currentSong.artist}
          </Text>
        </View>
        <WaterButton
          onPress={handleToggleFavorite}
          style={[
            styles.favoriteButton,
            {
              backgroundColor: colors.glassBackground,
              borderColor: colors.glassBorder,
            },
          ]}
        >
          <Heart
            size={21}
            color={currentSong.isFavorite ? colors.accentRose : colors.textMuted}
            fill={currentSong.isFavorite ? colors.accentRose : 'transparent'}
          />
        </WaterButton>
      </View>

      {/* Flowing Water-Wave Music Visualizer */}
      <View
        style={[
          styles.waveCard,
          {
            backgroundColor: colors.glassBackground,
            borderColor: colors.glassBorder,
          },
        ]}
      >
        <WaterWaveVisualizer
          isPlaying={isPlaying}
          width={width - 52}
          height={44}
        />
      </View>

      {/* Liquid Water-Wave Music Running Line */}
      <ProgressBar
        position={position}
        duration={duration}
        isPlaying={isPlaying}
        onSeek={handleSeek}
      />

      {/* Main Water-Feel Playback Controls */}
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

      {/* Apple Music Volume Bar */}
      <View style={styles.volumeRow}>
        <Volume1 size={16} color={colors.textMuted} />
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
        <Volume2 size={16} color={colors.textMuted} />
      </View>

      {/* Bottom Glass Auxiliary Bar: Lyrics, Equalizer & Queue */}
      <View style={styles.bottomBar}>
        <WaterButton
          onPress={() => navigation.navigate('Lyrics')}
          style={[
            styles.auxPill,
            {
              backgroundColor: colors.glassBackground,
              borderColor: colors.glassBorder,
            },
          ]}
        >
          <MessageSquareQuote size={16} color={colors.textSecondary} />
          <Text style={[styles.auxPillText, { color: colors.textSecondary }]}>Lyrics</Text>
        </WaterButton>

        <WaterButton
          onPress={() => navigation.navigate('Equalizer')}
          style={[
            styles.auxPill,
            {
              backgroundColor: colors.glassBackground,
              borderColor: colors.glassBorder,
            },
          ]}
        >
          <Sliders size={16} color={colors.textSecondary} />
          <Text style={[styles.auxPillText, { color: colors.textSecondary }]}>EQ</Text>
        </WaterButton>

        <WaterButton
          onPress={() => navigation.navigate('Queue')}
          style={[
            styles.auxPill,
            {
              backgroundColor: colors.glassBackground,
              borderColor: colors.glassBorder,
            },
          ]}
        >
          <ListMusic size={16} color={colors.textSecondary} />
          <Text style={[styles.auxPillText, { color: colors.textSecondary }]}>Queue</Text>
        </WaterButton>
      </View>

      <SleepTimerModal
        visible={sleepTimerVisible}
        onClose={() => setSleepTimerVisible(false)}
      />

      {/* AirPlay-style Output Selection Sheet */}
      <GlassBottomSheet
        visible={outputSheetVisible}
        onClose={() => setOutputSheetVisible(false)}
      >
        <Text style={[styles.sheetTitle, { color: colors.textPrimary }]}>Audio Output</Text>
        <Text style={[styles.sheetSub, { color: colors.textMuted }]}>
          Select active playback device
        </Text>
        <WaterButton
          onPress={() => setOutputSheetVisible(false)}
          style={[
            styles.outputRow,
            {
              backgroundColor: colors.primaryGlow,
              borderColor: colors.primary,
            },
          ]}
        >
          <Radio size={20} color={colors.primary} />
          <View style={styles.outputMeta}>
            <Text style={[styles.outputName, { color: colors.textPrimary }]}>
              This Device / Connected Audio
            </Text>
            <Text style={[styles.outputDetail, { color: colors.textSecondary }]}>
              System-routed speaker, wired, or Bluetooth
            </Text>
          </View>
          <Check size={18} color={colors.primary} />
        </WaterButton>
      </GlassBottomSheet>
    </ArtworkBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingBottom: 18,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 16,
    marginBottom: 16,
  },
  backBtn: {
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 20,
  },
  backBtnText: {
    color: '#FFF',
    fontWeight: '700',
  },
  dragHandleWrap: {
    alignItems: 'center',
    paddingTop: 10,
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 999,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 6,
  },
  headerTitleContainer: {
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 10,
  },
  playingFrom: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  albumName: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  topActions: {
    flexDirection: 'row',
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  outputBtnSpacing: {
    marginRight: 8,
  },
  artworkSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },
  artworkFrame: {
    width: ARTWORK_SIZE,
    height: ARTWORK_SIZE,
    borderRadius: 32,
    overflow: 'hidden',
    borderWidth: 1.5,
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.28,
    shadowRadius: 26,
    elevation: 14,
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
  metaSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
  },
  titleArtistBox: {
    flex: 1,
    marginRight: 16,
  },
  songTitle: {
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.3,
    marginBottom: 2,
  },
  artistName: {
    fontSize: 15,
    fontWeight: '500',
  },
  favoriteButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  waveCard: {
    marginHorizontal: 24,
    marginTop: 2,
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  volumeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 28,
    gap: 10,
  },
  volumeTouch: {
    flex: 1,
    paddingVertical: 8,
  },
  volumeTrack: {
    height: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },
  volumeFill: {
    height: '100%',
    borderRadius: 999,
  },
  bottomBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 20,
    gap: 10,
  },
  auxPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 22,
    borderWidth: 1,
  },
  auxPillText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 6,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  sheetSub: {
    fontSize: 12,
    marginTop: 2,
    marginBottom: 16,
  },
  outputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
  },
  outputMeta: {
    flex: 1,
    marginLeft: 12,
  },
  outputName: {
    fontSize: 15,
    fontWeight: '700',
  },
  outputDetail: {
    fontSize: 12,
    marginTop: 2,
  },
});

export default PlayerScreen;
