import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Dimensions,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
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
const ARTWORK_SIZE = Math.min(width - 88, 280);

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
      {/* Top Floating Glass Bar */}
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

        <View
          style={[
            styles.albumPill,
            {
              backgroundColor: colors.glassBackground,
              borderColor: colors.glassBorder,
            },
          ]}
        >
          <Text style={[styles.albumName, { color: colors.textPrimary }]} numberOfLines={1}>
            {currentSong.album || 'Rosh Library'}
          </Text>
        </View>

        <View style={styles.topActions}>
          <WaterButton
            onPress={handleToggleFavorite}
            style={[
              styles.iconCircle,
              {
                backgroundColor: colors.glassBackground,
                borderColor: colors.glassBorder,
                marginRight: 8,
              },
            ]}
          >
            <Heart
              size={19}
              color={currentSong.isFavorite ? colors.accentRose : colors.textPrimary}
              fill={currentSong.isFavorite ? colors.accentRose : 'transparent'}
            />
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
              size={19}
              color={sleepTimer.isActive ? colors.secondary : colors.textPrimary}
            />
          </WaterButton>
        </View>
      </View>

      {/* Apple Music Style Elevated Full-Rounded Artwork */}
      <View style={styles.artworkSection}>
        <View
          style={[
            styles.artworkFrame,
            {
              backgroundColor: colors.glassBackground,
              borderColor: colors.glassBorder,
              shadowColor: colors.primary,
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
        </View>
      </View>

      {/* Organic Curved Divider + Apple Music Rounded Glass Control Sheet */}
      <View style={styles.sheetOuter}>
        <Svg width={width} height={28} style={styles.curveSvg}>
          <Path
            d={`M 0 28 Q ${width / 2} -10 ${width} 28 L ${width} 28 L 0 28 Z`}
            fill={colors.glassStrong}
          />
        </Svg>
        <View
          style={[
            styles.playerSheet,
            {
              backgroundColor: colors.glassStrong,
              borderColor: colors.glassBorder,
            },
          ]}
        >
          {/* Centered Song Details */}
          <View style={styles.metaSection}>
            <Text style={[styles.songTitle, { color: colors.textPrimary }]} numberOfLines={1}>
              {currentSong.title}
            </Text>
            <Text style={[styles.artistName, { color: colors.textSecondary }]} numberOfLines={1}>
              {currentSong.artist}
            </Text>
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
              width={width - 56}
              height={46}
            />
          </View>

          {/* Apple Music Scrubber Progress Bar */}
          <ProgressBar
            position={position}
            duration={duration}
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

          {/* Circular Bottom Action Pills */}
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
              <Text style={[styles.auxPillText, { color: colors.textSecondary }]}>Up Next</Text>
            </WaterButton>
          </View>
        </View>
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
    borderRadius: 999,
  },
  backBtnText: {
    color: '#FFF',
    fontWeight: '700',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 14,
  },
  albumPill: {
    flex: 1,
    marginHorizontal: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
  },
  albumName: {
    fontSize: 12,
    fontWeight: '700',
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
    marginVertical: 6,
  },
  artworkFrame: {
    width: ARTWORK_SIZE,
    height: ARTWORK_SIZE,
    borderRadius: 34,
    overflow: 'hidden',
    borderWidth: 1.5,
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.30,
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
  sheetOuter: {
    width: '100%',
  },
  curveSvg: {
    marginBottom: -1,
  },
  playerSheet: {
    paddingTop: 4,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderTopLeftRadius: 34,
    borderTopRightRadius: 34,
  },
  metaSection: {
    alignItems: 'center',
    paddingHorizontal: 26,
    marginBottom: 8,
  },
  songTitle: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
    marginBottom: 4,
    textAlign: 'center',
  },
  artistName: {
    fontSize: 15,
    fontWeight: '500',
    textAlign: 'center',
  },
  waveCard: {
    marginHorizontal: 24,
    marginTop: 4,
    borderRadius: 22,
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
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
  },
  auxPillText: {
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default PlayerScreen;
