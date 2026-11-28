import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  PanResponder,
  View,
  Text,
  StyleSheet,
} from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop } from 'react-native-svg';
import { useTheme } from '../../theme/useTheme';

interface ProgressBarProps {
  position: number;
  duration: number;
  isPlaying?: boolean;
  onSeek: (position: number) => void;
}

const TRACK_HEIGHT = 30;
const MID_Y = TRACK_HEIGHT / 2;

const buildLiquidWaveLine = (
  activeWidth: number,
  phase: number,
  amplitude: number
): string => {
  if (activeWidth <= 1) {
    return `M 0 ${MID_Y} L 1 ${MID_Y}`;
  }
  const step = 4;
  let d = `M 0 ${MID_Y}`;
  for (let x = 0; x <= activeWidth; x += step) {
    const y = MID_Y + Math.sin(x / 18 - phase) * amplitude;
    d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  const endY = MID_Y + Math.sin(activeWidth / 18 - phase) * amplitude;
  d += ` L ${activeWidth.toFixed(1)} ${endY.toFixed(1)}`;
  return d;
};

/**
 * Apple Music Liquid-Glass Progress Bar with a flowing water-wave running line
 * and a scrubber thumb that grows on drag.
 */
export const ProgressBar: React.FC<ProgressBarProps> = ({
  position,
  duration,
  isPlaying = false,
  onSeek,
}) => {
  const { colors, reduceMotion } = useTheme();
  const [barWidth, setBarWidth] = useState(0);
  const [dragRatio, setDragRatio] = useState<number | null>(null);
  const [phase, setPhase] = useState(0);
  const thumbScale = useRef(new Animated.Value(1)).current;
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(Date.now());
  const barWidthRef = useRef(0);
  const durationRef = useRef(duration);
  durationRef.current = duration;

  useEffect(() => {
    if (reduceMotion) {
      setPhase(0);
      return;
    }
    let active = true;

    const tick = () => {
      if (!active) {return;}
      const now = Date.now();
      const dt = Math.min(0.05, (now - lastTimeRef.current) / 1000);
      lastTimeRef.current = now;
      const speed = isPlaying ? 5.2 : 1.0;
      setPhase(prev => (prev + dt * speed) % (Math.PI * 20));
      rafRef.current = requestAnimationFrame(tick);
    };

    lastTimeRef.current = Date.now();
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      active = false;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [isPlaying, reduceMotion]);

  const setThumbActive = (active: boolean) => {
    Animated.spring(thumbScale, {
      toValue: active ? 1.45 : 1,
      useNativeDriver: true,
      tension: 240,
      friction: 14,
    }).start();
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: evt => {
          setThumbActive(true);
          if (barWidthRef.current > 0) {
            const ratio = Math.max(
              0,
              Math.min(1, evt.nativeEvent.locationX / barWidthRef.current)
            );
            setDragRatio(ratio);
          }
        },
        onPanResponderMove: evt => {
          if (barWidthRef.current > 0) {
            const ratio = Math.max(
              0,
              Math.min(1, evt.nativeEvent.locationX / barWidthRef.current)
            );
            setDragRatio(ratio);
          }
        },
        onPanResponderRelease: evt => {
          setThumbActive(false);
          if (barWidthRef.current > 0 && durationRef.current > 0) {
            const ratio = Math.max(
              0,
              Math.min(1, evt.nativeEvent.locationX / barWidthRef.current)
            );
            onSeek(ratio * durationRef.current);
          }
          setDragRatio(null);
        },
        onPanResponderTerminate: () => {
          setThumbActive(false);
          setDragRatio(null);
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onSeek]
  );

  const formatTime = (secs: number) => {
    const s = Math.max(0, Math.floor(secs));
    const mins = Math.floor(s / 60);
    const rem = s % 60;
    return `${mins}:${rem < 10 ? '0' : ''}${rem}`;
  };

  const liveRatio =
    duration > 0 ? Math.min(1, Math.max(0, position / duration)) : 0;
  const effectiveRatio = dragRatio !== null ? dragRatio : liveRatio;
  const displayPosition =
    dragRatio !== null ? dragRatio * duration : position;
  const progressPercent = effectiveRatio * 100;
  const activeWidth = barWidth * effectiveRatio;
  const waveAmp = reduceMotion ? 0 : isPlaying ? 4.2 : 1.2;
  const wavePath = buildLiquidWaveLine(activeWidth, phase, waveAmp);
  const thumbOffsetY = Math.sin(activeWidth / 18 - phase) * waveAmp;

  return (
    <View style={styles.container}>
      <View
        {...panResponder.panHandlers}
        onLayout={e => {
          const w = e.nativeEvent.layout.width;
          barWidthRef.current = w;
          setBarWidth(w);
        }}
        style={styles.touchArea}
      >
        <View style={styles.trackWrap}>
          {/* Translucent Glass Background Rail */}
          <View
            style={[
              styles.unplayedRail,
              { backgroundColor: colors.playerProgressTrack },
            ]}
          />

          {/* Liquid Water-Wave Running Line */}
          {barWidth > 0 && (
            <Svg width={barWidth} height={TRACK_HEIGHT} style={styles.svgOverlay}>
              <Defs>
                <LinearGradient id="liquidProgressGrad" x1="0" y1="0" x2="1" y2="0">
                  <Stop offset="0" stopColor={colors.primary} stopOpacity="1" />
                  <Stop offset="0.6" stopColor={colors.secondary} stopOpacity="1" />
                  <Stop offset="1" stopColor={colors.secondaryLight} stopOpacity="1" />
                </LinearGradient>
              </Defs>
              <Path
                d={wavePath}
                fill="none"
                stroke="url(#liquidProgressGrad)"
                strokeWidth={4.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          )}

          {/* Water-Droplet Scrubber Thumb (grows on drag) */}
          <Animated.View
            pointerEvents="none"
            style={[
              styles.scrubberThumb,
              {
                left: `${progressPercent}%`,
                transform: [{ translateY: thumbOffsetY }, { scale: thumbScale }],
                shadowColor: colors.primary,
                borderColor: colors.primary,
              },
            ]}
          />
        </View>
      </View>
      <View style={styles.timeLabels}>
        <Text style={[styles.timeText, { color: colors.textMuted }]}>
          {formatTime(displayPosition)}
        </Text>
        <Text style={[styles.timeText, { color: colors.textMuted }]}>
          {formatTime(duration)}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: 24,
    marginVertical: 4,
  },
  touchArea: {
    paddingVertical: 8,
  },
  trackWrap: {
    height: TRACK_HEIGHT,
    position: 'relative',
    justifyContent: 'center',
  },
  unplayedRail: {
    height: 4.5,
    borderRadius: 999,
    width: '100%',
  },
  svgOverlay: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  scrubberThumb: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    marginLeft: -8,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.75,
    shadowRadius: 8,
    elevation: 6,
  },
  timeLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  timeText: {
    fontSize: 12,
    fontWeight: '600',
  },
});

export default ProgressBar;
