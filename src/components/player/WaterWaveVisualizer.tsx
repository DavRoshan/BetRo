import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop } from 'react-native-svg';
import { useTheme } from '../../theme/useTheme';
import { radii } from '../../theme/tokens';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface WaterWaveVisualizerProps {
  isPlaying: boolean;
  width?: number;
  height?: number;
  compact?: boolean;
}

const buildWavePath = (
  w: number,
  h: number,
  phase: number,
  amplitude: number,
  frequency: number,
  verticalOffset: number
): string => {
  const step = Math.max(8, Math.floor(w / 28));
  const midY = h * verticalOffset;
  let d = `M 0 ${h}`;

  for (let x = 0; x <= w; x += step) {
    const normX = x / w;
    // Taper gently near edges for a fluid iOS glass look
    const envelope = Math.sin(normX * Math.PI);
    const y =
      midY +
      Math.sin(normX * Math.PI * frequency + phase) * amplitude * (0.4 + 0.6 * envelope) +
      Math.cos(normX * Math.PI * (frequency * 0.5) - phase * 0.7) * (amplitude * 0.35);
    d += ` L ${x} ${y.toFixed(1)}`;
  }

  d += ` L ${w} ${h} Z`;
  return d;
};

/**
 * Flowing liquid water-wave music visualizer.
 * Gently ripples when paused and flows smoothly in layered translucent waves while playing.
 */
export const WaterWaveVisualizer: React.FC<WaterWaveVisualizerProps> = ({
  isPlaying,
  width = SCREEN_WIDTH - 48,
  height = 56,
  compact = false,
}) => {
  const { colors, isDark } = useTheme();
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

      // Smooth water flow speed when playing vs calm idle ripple when paused
      const speed = isPlaying ? 3.8 : 0.75;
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

  const baseAmp = isPlaying ? (compact ? 4.5 : 10) : (compact ? 1.5 : 3);
  const wave1 = buildWavePath(width, height, phase, baseAmp, 3.2, 0.52);
  const wave2 = buildWavePath(width, height, phase * 1.25 + 1.8, baseAmp * 0.8, 2.4, 0.58);
  const wave3 = buildWavePath(width, height, phase * 0.85 + 3.4, baseAmp * 0.6, 4.0, 0.65);

  return (
    <View style={[styles.container, { width, height }]}>
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id="waterGrad1" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={colors.secondary} stopOpacity={isDark ? '0.45' : '0.38'} />
            <Stop offset="1" stopColor={colors.primary} stopOpacity={isDark ? '0.40' : '0.32'} />
          </LinearGradient>
          <LinearGradient id="waterGrad2" x1="1" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.secondaryLight} stopOpacity={isDark ? '0.35' : '0.30'} />
            <Stop offset="1" stopColor={colors.primaryLight} stopOpacity={isDark ? '0.28' : '0.22'} />
          </LinearGradient>
        </Defs>
        <Path d={wave1} fill="url(#waterGrad1)" />
        <Path d={wave2} fill="url(#waterGrad2)" />
        <Path
          d={wave3}
          fill={colors.glassFillStrong}
        />
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    borderRadius: radii.md,
  },
});

export default WaterWaveVisualizer;
