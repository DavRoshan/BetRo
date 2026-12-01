import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, View, Text, StyleSheet } from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop } from 'react-native-svg';
import { useTheme } from '../../theme/useTheme';
import { glassTokens, radii, shadows, spacing, typography } from '../../theme/tokens';

interface ProgressBarProps {
  position: number;
  duration: number;
  isPlaying?: boolean;
  onSeek: (position: number) => void;
}

const SVG_HEIGHT = 24;

const buildWaterCrestLine = (
  filledWidth: number,
  height: number,
  phase: number,
  amplitude: number
): string => {
  if (filledWidth <= 1) {
    return `M 0 ${height / 2} L 1 ${height / 2}`;
  }
  const topBase = Math.max(4, (SVG_HEIGHT - height) / 2);
  const step = 4;
  let d = `M 0 ${topBase}`;
  for (let x = 0; x <= filledWidth; x += step) {
    const crestY = topBase + Math.sin(x / 22 - phase) * amplitude;
    d += ` L ${x.toFixed(1)} ${crestY.toFixed(1)}`;
  }
  const endY = topBase + Math.sin(filledWidth / 22 - phase) * amplitude;
  d += ` L ${filledWidth.toFixed(1)} ${endY.toFixed(1)}`;
  return d;
};

const buildWaterFillPath = (
  filledWidth: number,
  height: number,
  phase: number,
  amplitude: number
): string => {
  if (filledWidth <= 1) {
    return `M 0 ${height} L 0 0 L 1 0 L 1 ${height} Z`;
  }
  const topBase = Math.max(4, (SVG_HEIGHT - height) / 2);
  const bottomY = topBase + height;
  const crest = buildWaterCrestLine(filledWidth, height, phase, amplitude);
  return `${crest} L ${filledWidth.toFixed(1)} ${bottomY} L 0 ${bottomY} Z`;
};

/**
 * Spec 5.11 Water Flow Progress Bar:
 * 10px resting track (14px on drag), accent gradient liquid fill with a flowing
 * sine wave crest while playing (flattens when paused), droplet thumb, and
 * classic/thin/reduced-motion fallbacks.
 */
export const ProgressBar: React.FC<ProgressBarProps> = ({
  position,
  duration,
  isPlaying = false,
  onSeek,
}) => {
  const { colors, reduceMotion, reduceTransparency, appearance } = useTheme();
  const [barWidth, setBarWidth] = useState(0);
  const [dragRatio, setDragRatio] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [phase, setPhase] = useState(0);
  const thumbScale = useRef(new Animated.Value(1)).current;
  const barWidthRef = useRef(0);
  const durationRef = useRef(duration);
  durationRef.current = duration;

  const isWater = appearance.progressBarStyle === 'water' && !reduceMotion;

  useEffect(() => {
    if (!isWater || (!isPlaying && !isDragging)) {
      return;
    }
    let active = true;
    let rafId = 0;
    let last = Date.now();

    const tick = () => {
      if (!active) {
        return;
      }
      const now = Date.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPhase(prev => (prev + dt * 5.0) % (Math.PI * 20));
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      active = false;
      cancelAnimationFrame(rafId);
    };
  }, [isWater, isPlaying, isDragging]);

  const setDragVisual = (active: boolean) => {
    setIsDragging(active);
    if (reduceMotion) {
      thumbScale.setValue(active ? 1.2 : 1);
      return;
    }
    Animated.spring(thumbScale, {
      toValue: active ? 1.32 : 1,
      useNativeDriver: true,
      tension: glassTokens.springTension,
      friction: glassTokens.springFriction,
    }).start();
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: evt => {
          setDragVisual(true);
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
          setDragVisual(false);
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
          setDragVisual(false);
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
  const remaining = Math.max(0, duration - displayPosition);
  const progressPercent = effectiveRatio * 100;
  const filledWidth = barWidth * effectiveRatio;

  const trackHeight =
    appearance.progressBarStyle === 'thin'
      ? isDragging
        ? 8
        : 4
      : appearance.progressBarStyle === 'classic'
      ? isDragging
        ? 10
        : 6
      : isDragging
      ? 14
      : 10;

  const waveAmp = isWater && (isPlaying || isDragging) ? 2.6 : 0;
  const waterPath = buildWaterFillPath(filledWidth, trackHeight, phase, waveAmp);
  const waterCrest = buildWaterCrestLine(filledWidth, trackHeight, phase, waveAmp);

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
        <View style={styles.trackHost}>
          <View
            style={[
              styles.rail,
              {
                height: trackHeight,
                backgroundColor: reduceTransparency
                  ? colors.backgroundElevated
                  : colors.playerProgressTrack,
                borderTopColor: colors.glassBorderLight,
                borderLeftColor: colors.glassBorderLight,
                borderRightColor: colors.glassBorderDim,
                borderBottomColor: colors.glassBorderDim,
              },
            ]}
          >
            {appearance.progressBarStyle !== 'water' || reduceMotion ? (
              <View
                style={[
                  styles.solidFill,
                  reduceTransparency
                    ? styles.solidFillOpaque
                    : styles.solidFillTranslucent,
                  {
                    width: `${progressPercent}%`,
                    backgroundColor: colors.accent,
                  },
                ]}
              />
            ) : null}
          </View>

          {appearance.progressBarStyle === 'water' && !reduceMotion && barWidth > 0 && (
            <Svg width={barWidth} height={SVG_HEIGHT} style={styles.svgOverlay}>
              <Defs>
                <LinearGradient id="waterFlowGrad" x1="0" y1="0" x2="1" y2="0">
                  <Stop
                    offset="0"
                    stopColor={colors.accent}
                    stopOpacity={reduceTransparency ? '1' : '0.52'}
                  />
                  <Stop
                    offset="0.7"
                    stopColor={colors.accent}
                    stopOpacity={reduceTransparency ? '1' : '0.68'}
                  />
                  <Stop
                    offset="1"
                    stopColor={colors.accent}
                    stopOpacity={reduceTransparency ? '1' : '0.78'}
                  />
                </LinearGradient>
              </Defs>
              <Path d={waterPath} fill="url(#waterFlowGrad)" />
              <Path
                d={waterCrest}
                fill="none"
                stroke={colors.glassBorderLight}
                strokeWidth={1.5}
                strokeLinecap="round"
              />
            </Svg>
          )}

          {appearance.progressBarStyle !== 'thin' && (
            <Animated.View
              pointerEvents="none"
              style={[
                styles.dropletThumb,
                shadows.accentGlow,
                {
                  left: `${progressPercent}%`,
                  backgroundColor: reduceTransparency
                    ? colors.textPrimary
                    : colors.dropletFill,
                  borderColor: colors.glassBorderLight,
                  shadowColor: colors.accent,
                  transform: [{ scale: thumbScale }],
                },
              ]}
            />
          )}
        </View>
      </View>

      <View style={styles.timeLabels}>
        <Text style={[styles.timeText, { color: colors.textSecondary }]}>
          {formatTime(displayPosition)}
        </Text>
        <View
          style={[
            styles.hiResPill,
            {
              backgroundColor: colors.glassFill,
              borderColor: colors.glassBorderDim,
            },
          ]}
        >
          <View style={[styles.hiResDot, { backgroundColor: colors.accent }]} />
          <Text style={[styles.hiResText, { color: colors.textPrimary }]}>
            {isWater ? 'AQUA FLUID 24B/96K' : 'HI-RES 24B/96K'}
          </Text>
        </View>
        <Text style={[styles.timeText, { color: colors.textSecondary }]}>
          -{formatTime(remaining)}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: spacing.screenPadding,
  },
  touchArea: {
    height: 32,
    justifyContent: 'center',
  },
  trackHost: {
    height: SVG_HEIGHT,
    justifyContent: 'center',
    position: 'relative',
  },
  rail: {
    width: '100%',
    borderRadius: radii.pill,
    borderWidth: 1,
    overflow: 'hidden',
  },
  solidFill: {
    height: '100%',
    borderRadius: radii.pill,
  },
  solidFillOpaque: {
    opacity: 1,
  },
  solidFillTranslucent: {
    opacity: 0.68,
  },
  svgOverlay: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  dropletThumb: {
    position: 'absolute',
    width: 16,
    height: 16,
    marginLeft: -8,
    borderRadius: radii.pill,
    borderWidth: 2.5,
  },
  timeLabels: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  hiResPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  hiResDot: {
    width: 5,
    height: 5,
    borderRadius: radii.pill,
  },
  hiResText: {
    ...typography.caption,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  timeText: {
    ...typography.caption,
  },
});

export default ProgressBar;
