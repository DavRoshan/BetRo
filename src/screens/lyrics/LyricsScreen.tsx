import React, { useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
} from 'react-native';
import { ChevronDown, Music, Play, Pause } from 'lucide-react-native';
import { useTheme } from '../../theme/useTheme';
import { useAppDispatch, useAppSelector } from '../../store';
import { setIsPlaying } from '../../store/slices/playerSlice';
import audioService from '../../features/audio/audioService';
import ArtworkBackground from '../../components/common/ArtworkBackground';
import WaterButton from '../../components/common/WaterButton';
import GlassCard from '../../components/common/GlassCard';
import ProgressBar from '../../components/player/ProgressBar';

/**
 * Apple Music-inspired synced Lyrics screen with blurred artwork backdrop.
 */
export const LyricsScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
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
      'Enjoy the music & synced playback wave.',
    ];
  }, [currentSong]);

  const activeLineIndex = useMemo(() => {
    if (duration <= 0) {return 0;}
    const ratio = Math.min(0.99, Math.max(0, position / duration));
    return Math.floor(ratio * lyricLines.length);
  }, [position, duration, lyricLines.length]);

  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      y: Math.max(0, activeLineIndex * 54 - 90),
      animated: true,
    });
  }, [activeLineIndex]);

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
      {/* Top Drag Handle & Header */}
      <View style={styles.dragHandleWrap}>
        <View style={[styles.dragHandle, { backgroundColor: colors.glassSpecular }]} />
      </View>

      <View style={styles.topBar}>
        <View style={styles.songHeader}>
          <View
            style={[
              styles.thumbBox,
              { backgroundColor: colors.glassBackground, borderColor: colors.glassBorder },
            ]}
          >
            {currentSong?.artworkUri ? (
              <Image source={{ uri: currentSong.artworkUri }} style={styles.thumb} />
            ) : (
              <Music size={18} color={colors.primary} />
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

        <WaterButton
          onPress={() => navigation.goBack()}
          style={[
            styles.closeBtn,
            { backgroundColor: colors.glassBackground, borderColor: colors.glassBorder },
          ]}
        >
          <ChevronDown size={22} color={colors.textPrimary} />
        </WaterButton>
      </View>

      {/* Readable Highlighted Lyrics Scroll */}
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.lyricsContent}
      >
        {lyricLines.map((line, idx) => {
          const isActive = idx === activeLineIndex;
          const isPast = idx < activeLineIndex;
          return (
            <WaterButton
              key={`${idx}_${line}`}
              onPress={() => {
                const target = (idx / lyricLines.length) * duration;
                audioService.seekTo(target);
              }}
              style={[
                styles.lyricRow,
                isActive && styles.activeLyricRow,
                isActive && {
                  backgroundColor: colors.glassBackground,
                  borderColor: colors.glassBorder,
                },
              ]}
            >
              <Text
                style={[
                  styles.lyricText,
                  isActive
                    ? styles.lyricOpacityActive
                    : isPast
                      ? styles.lyricOpacityPast
                      : styles.lyricOpacityFuture,
                  {
                    color: isActive
                      ? colors.textPrimary
                      : isPast
                        ? colors.textSecondary
                        : colors.textMuted,
                  },
                  isActive && styles.activeLyricText,
                ]}
              >
                {line}
              </Text>
            </WaterButton>
          );
        })}
      </ScrollView>

      {/* Bottom Mini Glass Transport */}
      <GlassCard strong style={styles.bottomDock}>
        <ProgressBar
          position={position}
          duration={duration}
          isPlaying={isPlaying}
          onSeek={sec => audioService.seekTo(sec)}
        />
        <View style={styles.playRow}>
          <WaterButton
            onPress={handleTogglePlay}
            rippleColor="rgba(255, 255, 255, 0.45)"
            style={[styles.playBtn, { backgroundColor: colors.primary }]}
          >
            {isPlaying ? (
              <Pause size={22} color="#FFFFFF" fill="#FFFFFF" />
            ) : (
              <Play size={22} color="#FFFFFF" fill="#FFFFFF" />
            )}
          </WaterButton>
        </View>
      </GlassCard>
    </ArtworkBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  songHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  thumbBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
  songMeta: {
    flex: 1,
  },
  songTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  songArtist: {
    fontSize: 13,
    marginTop: 2,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lyricsContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 36,
  },
  lyricRow: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 18,
    marginVertical: 4,
  },
  activeLyricRow: {
    borderWidth: 1,
  },
  lyricOpacityActive: {
    opacity: 1,
  },
  lyricOpacityPast: {
    opacity: 0.65,
  },
  lyricOpacityFuture: {
    opacity: 0.45,
  },
  lyricText: {
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 30,
  },
  activeLyricText: {
    fontSize: 25,
    fontWeight: '800',
  },
  bottomDock: {
    marginHorizontal: 14,
    marginBottom: 18,
    paddingVertical: 10,
  },
  playRow: {
    alignItems: 'center',
    marginTop: 4,
  },
  playBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default LyricsScreen;
