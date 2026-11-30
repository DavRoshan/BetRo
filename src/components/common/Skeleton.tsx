import React, { useEffect, useRef } from 'react';
import { Animated, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { useTheme } from '../../theme/useTheme';
import { radii, spacing } from '../../theme/tokens';

interface SkeletonBoxProps {
  width?: number | `${number}%`;
  height: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Shimmering glass placeholder respecting reduceMotion and reduceTransparency.
 */
export const SkeletonBox: React.FC<SkeletonBoxProps> = ({
  width = '100%',
  height,
  borderRadius = radii.sm,
  style,
}) => {
  const { colors, reduceMotion, reduceTransparency } = useTheme();
  const pulse = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    if (reduceMotion) {
      pulse.setValue(0.6);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 0.9,
          duration: 850,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.45,
          duration: 850,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, reduceMotion]);

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: reduceTransparency
            ? colors.backgroundElevated
            : colors.glassFillStrong,
          opacity: pulse,
        },
        style,
      ]}
    />
  );
};

export const SkeletonList: React.FC<{ count?: number }> = ({ count = 5 }) => (
  <View style={styles.list}>
    {Array.from({ length: count }).map((_, index) => (
      <View key={index} style={styles.row}>
        <SkeletonBox width={56} height={56} borderRadius={radii.thumbnail} />
        <View style={styles.rowText}>
          <SkeletonBox width="68%" height={16} borderRadius={radii.thumbnail} />
          <SkeletonBox width="44%" height={12} borderRadius={radii.thumbnail} />
        </View>
      </View>
    ))}
  </View>
);

export const SkeletonCardRow: React.FC<{ count?: number }> = ({ count = 3 }) => (
  <View style={styles.cardRow}>
    {Array.from({ length: count }).map((_, index) => (
      <View key={index} style={styles.cardItem}>
        <SkeletonBox width={160} height={160} borderRadius={radii.artwork} />
        <SkeletonBox width={132} height={14} borderRadius={radii.thumbnail} />
        <SkeletonBox width={96} height={12} borderRadius={radii.thumbnail} />
      </View>
    ))}
  </View>
);

const styles = StyleSheet.create({
  list: {
    gap: spacing.cardGap,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.cardGap,
  },
  rowText: {
    flex: 1,
    gap: spacing.sm,
  },
  cardRow: {
    flexDirection: 'row',
    gap: spacing.cardGap,
  },
  cardItem: {
    gap: spacing.sm,
  },
});

export default SkeletonBox;
