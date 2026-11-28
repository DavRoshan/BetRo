import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop } from 'react-native-svg';
import { useTheme } from '../../theme/useTheme';

interface ProgressBarProps {
  position: number;
  duration: number;
  isPlaying?: boolean;
  onSeek: (position: number) => void;
}

const TRACK_HEIGHT = 28;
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
    const y = MID_Y + Math.sin((x / 18) - phase) * amplitude;
    d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  const endY = MID_Y + Math.sin((activeWidth / 18) - phase) * amplitude;
  d += ` L ${activeWidth.toFixed(1)} ${endY.toFixed(1)}`;
  return d;
};

/**
 * Apple Music Liquid-Glass Progress Bar with a flowing water-wave running line.
 */
export const ProgressBar: React.FC<ProgressBarProps> = ({
  position,
  duration,
  isPlaying = false,
  onSeek,
}) => {
  const { colors } = useTheme();
  const [barWidth, setBarWidth] = useState(0);
  const [phase, setPhase] = useState(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(Date.now());

  useEffect(() => {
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
  }, [isPlaying]);

  const formatTime = (secs: number) => {
    const s = Math.max(0, Math.floor(secs));
    const mins = Math.floor(s / 60);
    const rem = s % 60;
    return `${mins}:${rem < 10 ? '0' : ''}${rem}`;
  };

  const progressRatio = duration > 0 ? Math.min(1, Math.max(0, position / duration)) : 0;
  const progressPercent = progressRatio * 100;
  const activeWidth = barWidth * progressRatio;
  const waveAmp = isPlaying ? 4.2 : 1.2;
  const wavePath = buildLiquidWaveLine(activeWidth, phase, waveAmp);
  const thumbOffsetY = Math.sin((activeWidth / 18) - phase) * waveAmp;

  const handleBarPress = (event: any) => {
    if (barWidth > 0 && duration > 0) {
      const { locationX } = event.nativeEvent;
      const ratio = Math.max(0, Math.min(1, locationX / barWidth));
      onSeek(ratio * duration);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        activeOpacity={1}
        onPress={handleBarPress}
        onLayout={e => setBarWidth(e.nativeEvent.layout.width)}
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

          {/* Water-Droplet Scrubber Thumb */}
          <View
            style={[
              styles.scrubberThumb,
              {
                left: `${progressPercent}%`,
                transform: [{ translateY: thumbOffsetY }],
                shadowColor: colors.secondary,
                borderColor: colors.secondary,
              },
            ]}
          />
        </View>
      </TouchableOpacity>
      <View style={styles.timeLabels}>
        <Text style={[styles.timeText, { color: colors.textMuted }]}>{formatTime(position)}</Text>
        <Text style={[styles.timeText, { color: colors.textMuted }]}>{formatTime(duration)}</Text>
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
    paddingVertical: 4,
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
