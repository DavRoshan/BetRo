import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors } from '../../theme/colors';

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
        <View style={styles.track}>
          <View style={[styles.progress, { width: `${progressPercent}%` }]} />
          <View style={[styles.scrubberThumb, { left: `${progressPercent}%` }]} />
        </View>
      </TouchableOpacity>
      <View style={styles.timeLabels}>
        <Text style={styles.timeText}>{formatTime(position)}</Text>
        <Text style={styles.timeText}>{formatTime(duration)}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: 24,
    marginVertical: 12,
  },
  touchArea: {
    paddingVertical: 10,
  },
  track: {
    height: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 3,
    position: 'relative',
    justifyContent: 'center',
  },
  progress: {
    height: '100%',
    backgroundColor: colors.secondary,
    borderRadius: 3,
  },
  scrubberThumb: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#FFFFFF',
    marginLeft: -7,
    shadowColor: colors.secondary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 4,
  },
  timeLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  timeText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textMuted,
  },
});

export default ProgressBar;

