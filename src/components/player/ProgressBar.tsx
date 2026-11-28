import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../theme/useTheme';

interface ProgressBarProps {
  position: number;
  duration: number;
  onSeek: (position: number) => void;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  position,
  duration,
  onSeek,
}) => {
  const { colors } = useTheme();

  const formatTime = (secs: number) => {
    const s = Math.max(0, Math.floor(secs));
    const mins = Math.floor(s / 60);
    const rem = s % 60;
    return `${mins}:${rem < 10 ? '0' : ''}${rem}`;
  };

  const [barWidth, setBarWidth] = React.useState(0);
  const progressPercent = duration > 0 ? Math.min(100, Math.max(0, (position / duration) * 100)) : 0;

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
        <View style={[styles.track, { backgroundColor: colors.playerProgressTrack }]}>
          <View
            style={[
              styles.progress,
              {
                width: `${progressPercent}%`,
                backgroundColor: colors.playerProgressActive,
              },
            ]}
          />
          <View
            style={[
              styles.scrubberThumb,
              {
                left: `${progressPercent}%`,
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
    marginVertical: 8,
  },
  touchArea: {
    paddingVertical: 10,
  },
  track: {
    height: 6,
    borderRadius: 3,
    position: 'relative',
    justifyContent: 'center',
  },
  progress: {
    height: '100%',
    borderRadius: 3,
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
    shadowOpacity: 0.7,
    shadowRadius: 6,
    elevation: 4,
  },
  timeLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  timeText: {
    fontSize: 12,
    fontWeight: '600',
  },
});

export default ProgressBar;
