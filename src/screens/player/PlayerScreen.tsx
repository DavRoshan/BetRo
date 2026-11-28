import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  View,
  Text,
  StyleSheet,
  Image,
  Dimensions,
} from 'react-native';
import {
  ChevronDown,
  ListMusic,
  Sliders,
  Moon,
  Heart,
  Music,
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
import GlassBackground from '../../components/common/GlassBackground';
import WaterButton from '../../components/common/WaterButton';
import ProgressBar from '../../components/player/ProgressBar';
import PlayerControls from '../../components/player/PlayerControls';
import WaterWaveVisualizer from '../../components/player/WaterWaveVisualizer';
import SleepTimerModal from '../../components/modals/SleepTimerModal';

const { width } = Dimensions.get('window');
const ARTWORK_SIZE = Math.min(width - 72, 310);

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
  const artworkScale = useRef(new Animated.Value(isPlaying ? 1 : 0.92)).current;

  useEffect(() => {
    Animated.spring(artworkScale, {
      toValue: isPlaying ? 1 : 0.92,
      useNativeDriver: true,
      tension: 120,
      friction: 14,
    }).start();
  }, [isPlaying, artworkScale]);

  if (!currentSong) {
    return (
      <GlassBackground style={styles.emptyContainer}>
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          No song is currently playing
        </Text>
        <WaterButton
          onPress={() => navigation.goBack()}
          style={[styles.backBtn, { backgroundColor: colors.primary }]}
        >
          <Text style={styles.backBtnText}>Back</Text>
        </WaterButton>
      </GlassBackground>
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

  return (
    <GlassBackground style={styles.container}>
      {/* Apple Music Style Drag Handle Pill */}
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
          <ChevronDown size={24} color={colors.textPrimary} />
        </WaterButton>

        <View style={styles.headerTitleContainer}>
          <Text style={[styles.playingFrom, { color: colors.textMuted }]}>PLAYING FROM</Text>
          <Text style={[styles.albumName, { color: colors.textPrimary }]} numberOfLines={1}>
            {currentSong.album || 'Local Music'}
          </Text>
        </View>

        <View style={styles.topActions}>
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
              size={20}
              color={sleepTimer.isActive ? colors.secondary : colors.textPrimary}
            />
          </WaterButton>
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
            size={22}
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
          height={54}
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

      {/* Bottom Glass Auxiliary Bar: Equalizer & Queue */}
      <View style={styles.bottomBar}>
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
          <Sliders size={18} color={colors.textSecondary} />
          <Text style={[styles.auxPillText, { color: colors.textSecondary }]}>Equalizer</Text>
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
          <ListMusic size={18} color={colors.textSecondary} />
          <Text style={[styles.auxPillText, { color: colors.textSecondary }]}>Queue</Text>
        </WaterButton>
      </View>

      <SleepTimerModal
        visible={sleepTimerVisible}
        onClose={() => setSleepTimerVisible(false)}
      />
    </GlassBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingBottom: 22,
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
    width: 42,
    height: 5,
    borderRadius: 999,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  headerTitleContainer: {
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 12,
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
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  artworkSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
  },
  artworkFrame: {
    width: ARTWORK_SIZE,
    height: ARTWORK_SIZE,
    borderRadius: 34,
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
    paddingHorizontal: 26,
  },
  titleArtistBox: {
    flex: 1,
    marginRight: 16,
  },
  songTitle: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
    marginBottom: 4,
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
    marginTop: 6,
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 28,
    gap: 14,
  },
  auxPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 22,
    borderWidth: 1,
  },
  auxPillText: {
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default PlayerScreen;
