import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, StyleSheet, View } from 'react-native';
import { Volume1, Volume2 } from 'lucide-react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { useTheme } from '../../theme/useTheme';
import { glassTokens, radii, shadows, spacing } from '../../theme/tokens';

interface WaterVolumeSliderProps {
  volume: number; // 0..1
  isPlaying?: boolean;
  onChangeVolume: (val: number) => void;
}

const SVG_HEIGHT = 20;

const buildVolumeWave = (
  filledWidth: number,
  height: number,
  phase: number,
  amp: number
): string => {
  if (filledWidth <= 1) {
    return `M 0 ${height} L 0 0 L 1 0 L 1 ${height} Z`;
  }
  const topBase = Math.max(3, (SVG_HEIGHT - height) / 2);
  const bottomY = topBase + height;
  const step = 5;
  let d = `M 0 ${bottomY} L 0 ${topBase}`;
  for (let x = 0; x <= filledWidth; x += step) {
    const y = topBase + Math.sin(x / 18 - phase) * amp;
    d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  const endY = topBase + Math.sin(filledWidth / 18 - phase) * amp;
  d += ` L ${filledWidth.toFixed(1)} ${endY.toFixed(1)} L ${filledWidth.toFixed(1)} ${bottomY} Z`;
  return d;
};

/**
 * Spec 5.11 Water Volume Slider with droplet thumb and splash ripple on release.
 */
export const WaterVolumeSlider: React.FC<WaterVolumeSliderProps> = ({
  volume,
  isPlaying = false,
  onChangeVolume,
}) => {
  const { colors, reduceMotion, appearance } = useTheme();
  const [barWidth, setBarWidth] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [phase, setPhase] = useState(0);
  const barWidthRef = useRef(0);
  const splashScale = useRef(new Animated.Value(0)).current;
  const splashOpacity = useRef(new Animated.Value(0)).current;

  const isWater = appearance.progressBarStyle === 'water' && !reduceMotion;

  useEffect(() => {
    if (!isWater || (!isPlaying && !dragging)) {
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
      setPhase(prev => (prev + dt * 4.5) % (Math.PI * 20));
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => {
      active = false;
      cancelAnimationFrame(rafId);
    };
  }, [isWater, isPlaying, dragging]);

  const triggerSplash = () => {
    if (reduceMotion) {
      return;
    }
    splashScale.setValue(0.6);
    splashOpacity.setValue(0.65);
    Animated.parallel([
      Animated.timing(splashScale, {
        toValue: 2.1,
        duration: 380,
        useNativeDriver: true,
      }),
      Animated.timing(splashOpacity, {
        toValue: 0,
        duration: 380,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const updateFromX = (x: number) => {
    if (barWidthRef.current > 0) {
      const ratio = Math.max(0, Math.min(1, x / barWidthRef.current));
      onChangeVolume(ratio);
    }
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: evt => {
          setDragging(true);
          updateFromX(evt.nativeEvent.locationX);
        },
        onPanResponderMove: evt => {
          updateFromX(evt.nativeEvent.locationX);
        },
        onPanResponderRelease: evt => {
          setDragging(false);
          updateFromX(evt.nativeEvent.locationX);
          triggerSplash();
        },
        onPanResponderTerminate: () => {
          setDragging(false);
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onChangeVolume]
  );

  const clamped = Math.max(0, Math.min(1, volume));
  const percent = clamped * 100;
  const filledWidth = barWidth * clamped;
  const trackHeight = dragging ? 10 : 6;
  const waveAmp = isWater && (isPlaying || dragging) ? 1.8 : 0;
  const path = buildVolumeWave(filledWidth, trackHeight, phase, waveAmp);

  return (
    <View style={styles.row}>
      <Volume1 size={18} color={colors.textSecondary} />
      <View
        {...panResponder.panHandlers}
        onLayout={e => {
          const w = e.nativeEvent.layout.width;
          barWidthRef.current = w;
          setBarWidth(w);
        }}
        style={styles.touchArea}
      >
        <View style={styles.host}>
          <View
            style={[
              styles.rail,
              {
                height: trackHeight,
                backgroundColor: colors.playerProgressTrack,
              },
            ]}
          >
            {!isWater && (
              <View
                style={[
                  styles.solidFill,
                  { width: `${percent}%`, backgroundColor: colors.textPrimary },
                ]}
              />
            )}
          </View>

          {isWater && barWidth > 0 && (
            <Svg width={barWidth} height={SVG_HEIGHT} style={styles.svgOverlay}>
              <Defs>
                <LinearGradient id="volWaterGrad" x1="0" y1="0" x2="1" y2="0">
                  <Stop offset="0" stopColor={colors.accent} stopOpacity="0.85" />
                  <Stop offset="1" stopColor={colors.textPrimary} stopOpacity="0.95" />
                </LinearGradient>
              </Defs>
              <Path d={path} fill="url(#volWaterGrad)" />
            </Svg>
          )}

          <Animated.View
            pointerEvents="none"
            style={[
              styles.splashRing,
              {
                left: `${percent}%`,
                borderColor: colors.accent,
                opacity: splashOpacity,
                transform: [{ scale: splashScale }],
              },
            ]}
          />
          <View
            pointerEvents="none"
            style={[
              styles.thumb,
              shadows.glass,
              {
                left: `${percent}%`,
                backgroundColor: colors.textPrimary,
                borderColor: colors.accent,
              },
            ]}
          />
        </View>
      </View>
      <Volume2 size={18} color={colors.textSecondary} />
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.screenPadding,
    gap: spacing.cardGap,
  },
  touchArea: {
    flex: 1,
    minHeight: glassTokens.minTouchSize,
    justifyContent: 'center',
  },
  host: {
    height: SVG_HEIGHT,
    justifyContent: 'center',
    position: 'relative',
  },
  rail: {
    width: '100%',
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  solidFill: {
    height: '100%',
    borderRadius: radii.pill,
  },
  svgOverlay: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  thumb: {
    position: 'absolute',
    width: 14,
    height: 14,
    marginLeft: -7,
    borderRadius: radii.pill,
    borderWidth: 2,
  },
  splashRing: {
    position: 'absolute',
    width: 22,
    height: 22,
    marginLeft: -11,
    borderRadius: radii.pill,
    borderWidth: 1.5,
  },
});

export default WaterVolumeSlider;
