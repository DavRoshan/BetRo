import React, { useMemo, useRef, useState } from 'react';
import {
  Animated,
  PanResponder,
  View,
  Text,
  StyleSheet,
} from 'react-native';
import { useTheme } from '../../theme/useTheme';
import { glassTokens, radii, spacing, typography } from '../../theme/tokens';

interface ProgressBarProps {
  position: number;
  duration: number;
  isPlaying?: boolean;
  onSeek: (position: number) => void;
}

/**
 * Spec Section 5.5 #5: thin 4px track that grows to 8px while dragging,
 * accent fill, elapsed and remaining time in caption.
 */
export const ProgressBar: React.FC<ProgressBarProps> = ({
  position,
  duration,
  onSeek,
}) => {
  const { colors, reduceMotion } = useTheme();
  const [dragRatio, setDragRatio] = useState<number | null>(null);
  const trackScaleY = useRef(new Animated.Value(1)).current;
  const barWidthRef = useRef(0);
  const durationRef = useRef(duration);
  durationRef.current = duration;

  const setDragging = (active: boolean) => {
    if (reduceMotion) {
      trackScaleY.setValue(active ? 2 : 1);
      return;
    }
    Animated.spring(trackScaleY, {
      toValue: active ? 2 : 1,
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
          setDragging(true);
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
          setDragging(false);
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
          setDragging(false);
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

  return (
    <View style={styles.container}>
      <View
        {...panResponder.panHandlers}
        onLayout={e => {
          barWidthRef.current = e.nativeEvent.layout.width;
        }}
        style={styles.touchArea}
      >
        <Animated.View
          style={[
            styles.trackRail,
            {
              backgroundColor: colors.playerProgressTrack,
              transform: [{ scaleY: trackScaleY }],
            },
          ]}
        >
          <View
            style={[
              styles.trackFill,
              {
                width: `${progressPercent}%`,
                backgroundColor: colors.accent,
              },
            ]}
          />
        </Animated.View>
      </View>

      <View style={styles.timeLabels}>
        <Text style={[styles.timeText, { color: colors.textSecondary }]}>
          {formatTime(displayPosition)}
        </Text>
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
    height: 28,
    justifyContent: 'center',
  },
  trackRail: {
    height: 4,
    borderRadius: radii.pill,
    overflow: 'hidden',
    width: '100%',
  },
  trackFill: {
    height: '100%',
    borderRadius: radii.pill,
  },
  timeLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  timeText: {
    ...typography.caption,
  },
});

export default ProgressBar;
