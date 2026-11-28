import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Dimensions,
} from 'react-native';
import { Play, Pause, SkipForward, Music } from 'lucide-react-native';
import { useAppDispatch, useAppSelector } from '../../store';
import { setIsPlaying } from '../../store/slices/playerSlice';
import audioService from '../../features/audio/audioService';
import { useTheme } from '../../theme/useTheme';
import WaterButton from '../common/WaterButton';
import WaterWaveVisualizer from './WaterWaveVisualizer';

const { width } = Dimensions.get('window');

interface MiniPlayerProps {
  onPress: () => void;
}

export const MiniPlayer: React.FC<MiniPlayerProps> = ({ onPress }) => {
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const currentSong = useAppSelector(state => state.player.currentSong);
  const isPlaying = useAppSelector(state => state.player.isPlaying);
  const position = useAppSelector(state => state.player.position);
  const duration = useAppSelector(state => state.player.duration) || 1;

  if (!currentSong) {return null;}

  const progressPercent = Math.min(100, Math.max(0, (position / duration) * 100));

  const handleTogglePlay = async () => {
    if (isPlaying) {
      await audioService.pause();
      dispatch(setIsPlaying(false));
    } else {
      await audioService.play();
      dispatch(setIsPlaying(true));
    }
  };

  const handleSkipNext = async () => {
    await audioService.skipToNext();
  };

  return (
    <WaterButton
      onPress={onPress}
      scaleTo={0.98}
      style={[
        styles.container,
        {
          backgroundColor: colors.glassStrong,
          borderColor: colors.glassBorder,
          shadowColor: colors.shadowColor,
        },
      ]}
    >
      {/* Subtle flowing water wave across the bottom of the glass mini-player */}
      <View pointerEvents="none" style={styles.waveBackdrop}>
        <WaterWaveVisualizer
          isPlaying={isPlaying}
          width={width - 24}
          height={26}
          compact
        />
      </View>

      {/* Progress Bar Line */}
      <View style={[styles.progressBarTrack, { backgroundColor: colors.playerProgressTrack }]}>
        <View
          style={[
            styles.progressBarFill,
            {
              width: `${progressPercent}%`,
              backgroundColor: colors.secondary,
            },
          ]}
        />
      </View>

      <View style={styles.content}>
        {/* Artwork */}
        <View
          style={[
            styles.artworkContainer,
            {
              backgroundColor: colors.surfaceHighlight,
              borderColor: colors.glassBorder,
            },
          ]}
        >
          {currentSong.artworkUri ? (
            <Image
              source={{ uri: currentSong.artworkUri }}
              style={styles.artwork}
            />
          ) : (
            <View style={styles.placeholderArtwork}>
              <Music size={18} color={colors.primaryLight} />
            </View>
          )}
        </View>

        {/* Track Details */}
        <View style={styles.trackInfo}>
          <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
            {currentSong.title}
          </Text>
          <Text style={[styles.artist, { color: colors.textSecondary }]} numberOfLines={1}>
            {currentSong.artist}
          </Text>
        </View>

        {/* Water-Feel Controls */}
        <View style={styles.actions}>
          <WaterButton
            onPress={handleTogglePlay}
            rippleColor="rgba(255, 255, 255, 0.45)"
            style={[
              styles.playButton,
              {
                backgroundColor: colors.primary,
                shadowColor: colors.primary,
              },
            ]}
          >
            {isPlaying ? (
              <Pause size={17} color="#FFFFFF" fill="#FFFFFF" />
            ) : (
              <Play size={17} color="#FFFFFF" fill="#FFFFFF" />
            )}
          </WaterButton>

          <WaterButton
            onPress={handleSkipNext}
            style={[
              styles.skipButton,
              {
                backgroundColor: colors.surfaceHighlight,
                borderColor: colors.glassBorder,
              },
            ]}
          >
            <SkipForward size={18} color={colors.textPrimary} />
          </WaterButton>
        </View>
      </View>
    </WaterButton>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 12,
    marginBottom: 8,
    borderRadius: 22,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingBottom: 9,
    paddingTop: 10,
    position: 'relative',
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 10,
  },
  waveBackdrop: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    opacity: 0.55,
  },
  progressBarTrack: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2.5,
  },
  progressBarFill: {
    height: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  artworkContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    overflow: 'hidden',
    marginRight: 12,
    borderWidth: 1,
  },
  artwork: {
    width: '100%',
    height: '100%',
  },
  placeholderArtwork: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  trackInfo: {
    flex: 1,
    marginRight: 10,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 2,
  },
  artist: {
    fontSize: 12,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  playButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  skipButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});

export default MiniPlayer;
