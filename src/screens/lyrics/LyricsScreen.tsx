import React, { useEffect, useMemo, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, Image } from 'react-native';
import { ChevronDown, Music, Play, Pause } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/useTheme';
import { glassTokens, radii, spacing, typography } from '../../theme/tokens';
import { useAppDispatch, useAppSelector } from '../../store';
import { setIsPlaying } from '../../store/slices/playerSlice';
import audioService from '../../features/audio/audioService';
import ArtworkBackground from '../../components/common/ArtworkBackground';
import IconGlassButton from '../../components/common/IconGlassButton';
import GlassCard from '../../components/common/GlassCard';
import ProgressBar from '../../components/player/ProgressBar';
import WaterButton from '../../components/common/WaterButton';

/**
 * Spec Section 5.7: ArtworkBackground, 28 bold active line in white,
 * inactive lines dimmed (40% opacity), smooth auto-scroll, tap line to seek.
 */
export const LyricsScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const { colors, reduceMotion } = useTheme();
  const insets = useSafeAreaInsets();
  const currentSong = useAppSelector(state => state.player.currentSong);
  const isPlaying = useAppSelector(state => state.player.isPlaying);
  const position = useAppSelector(state => state.player.position);
  const duration = useAppSelector(state => state.player.duration) || 180;

  const lyricLines = useMemo(() => {
    const title = currentSong?.title || 'Local Track';
    const artist = currentSong?.artist || 'Unknown Artist';
    const album = currentSong?.album || 'Offline Library';
    return [
      `♪  ${title}  ♪`,
      `Performed by ${artist}`,
      `From ${album}`,
      '• • •',
      'Feel every beat in crystal clarity',
      'Pure offline sound, zero interruptions',
      'Liquid glass waves moving with the rhythm',
      'Every note tuned for your device',
      '• • •',
      'No embedded LRC lyrics found in this local file.',
      'Tap any line to seek playback.',
    ];
  }, [currentSong]);

  const activeLineIndex = useMemo(() => {
    if (duration <= 0) {
      return 0;
    }
    const ratio = Math.min(0.99, Math.max(0, position / duration));
    return Math.floor(ratio * lyricLines.length);
  }, [position, duration, lyricLines.length]);

  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      y: Math.max(0, activeLineIndex * 64 - 100),
      animated: !reduceMotion,
    });
  }, [activeLineIndex, reduceMotion]);

  const handleTogglePlay = async () => {
    if (isPlaying) {
      await audioService.pause();
      dispatch(setIsPlaying(false));
    } else {
      await audioService.play();
      dispatch(setIsPlaying(true));
    }
  };

  return (
    <ArtworkBackground artworkUri={currentSong?.artworkUri} style={styles.container}>
      <View style={[styles.topBar, { paddingTop: insets.top + spacing.md }]}>
        <View style={styles.songHeader}>
          <View
            style={[
              styles.thumbBox,
              {
                backgroundColor: colors.glassFill,
                borderColor: colors.glassBorderDim,
              },
            ]}
          >
            {currentSong?.artworkUri ? (
              <Image source={{ uri: currentSong.artworkUri }} style={styles.thumb} />
            ) : (
              <Music size={20} color={colors.textSecondary} />
            )}
          </View>
          <View style={styles.songMeta}>
            <Text style={[styles.songTitle, { color: colors.textPrimary }]} numberOfLines={1}>
              {currentSong?.title || 'No Track'}
            </Text>
            <Text style={[styles.songArtist, { color: colors.textSecondary }]} numberOfLines={1}>
              {currentSong?.artist || 'Offline Library'}
            </Text>
          </View>
        </View>

        <IconGlassButton
          onPress={() => navigation.goBack()}
          accessibilityLabel="Close lyrics"
          icon={<ChevronDown size={20} color={colors.textPrimary} />}
        />
      </View>

      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.lyricsContent}
      >
        {lyricLines.map((line, idx) => {
          const isActive = idx === activeLineIndex;
          return (
            <WaterButton
              key={`${idx}_${line}`}
              onPress={() => {
                const target = (idx / lyricLines.length) * duration;
                audioService.seekTo(target);
              }}
              style={styles.lyricRow}
            >
              <Text
                style={[
                  styles.lyricText,
                  isActive ? styles.lyricActive : styles.lyricDimmed,
                  {
                    color: colors.textPrimary,
                  },
                ]}
              >
                {line}
              </Text>
            </WaterButton>
          );
        })}
      </ScrollView>

      <View style={[styles.dockWrap, { paddingBottom: insets.bottom + spacing.md }]}>
        <GlassCard strong style={styles.bottomDock}>
          <ProgressBar
            position={position}
            duration={duration}
            isPlaying={isPlaying}
            onSeek={sec => audioService.seekTo(sec)}
          />
          <View style={styles.playRow}>
            <IconGlassButton
              onPress={handleTogglePlay}
              size={56}
              accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
              icon={
                isPlaying ? (
                  <Pause size={24} color={colors.textPrimary} fill={colors.textPrimary} />
                ) : (
                  <Play size={24} color={colors.textPrimary} fill={colors.textPrimary} />
                )
              }
            />
          </View>
        </GlassCard>
      </View>
    </ArtworkBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: spacing.md,
  },
  songHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: spacing.cardGap,
  },
  thumbBox: {
    width: 48,
    height: 48,
    borderRadius: radii.thumbnail,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.cardGap,
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
  songMeta: {
    flex: 1,
  },
  songTitle: {
    ...typography.headline,
  },
  songArtist: {
    ...typography.caption,
  },
  lyricsContent: {
    paddingHorizontal: spacing.screenPadding,
    paddingVertical: spacing.lg,
    gap: spacing.cardGap,
  },
  lyricRow: {
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
  },
  lyricText: {
    ...typography.lyricsActive,
  },
  lyricActive: {
    opacity: 1,
  },
  lyricDimmed: {
    opacity: glassTokens.disabledOpacity,
  },
  dockWrap: {
    paddingHorizontal: spacing.screenPadding,
  },
  bottomDock: {
    gap: spacing.sm,
  },
  playRow: {
    alignItems: 'center',
  },
});

export default LyricsScreen;
