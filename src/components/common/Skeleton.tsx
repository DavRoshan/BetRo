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
 * Shimmering Liquid Glass placeholder block.
 */
export const SkeletonBox: React.FC<SkeletonBoxProps> = ({
  width = '100%',
  height,
  borderRadius = radii.sm,
  style,
}) => {
  const { colors, reduceMotion } = useTheme();
  const pulse = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    if (reduceMotion) {return;}
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 0.9,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.45,
          duration: 900,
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
          backgroundColor: colors.glassFillStrong,
          opacity: pulse,
        },
        style,
      ]}
    />
  );
};

export const SkeletonCard: React.FC = () => (
  <View style={styles.cardWrap}>
    <SkeletonBox width={160} height={160} borderRadius={radii.artwork} />
    <SkeletonBox width={128} height={14} borderRadius={radii.thumb} style={styles.mtSm} />
    <SkeletonBox width={88} height={12} borderRadius={radii.thumb} style={styles.mtXs} />
  </View>
);

export const SkeletonSongRow: React.FC = () => (
  <View style={styles.rowWrap}>
    <SkeletonBox width={56} height={56} borderRadius={radii.thumb} />
    <View style={styles.rowMeta}>
      <SkeletonBox width="68%" height={16} borderRadius={radii.thumb} />
      <SkeletonBox width="42%" height={12} borderRadius={radii.thumb} style={styles.mtXs} />
    </View>
  </View>
);

const styles = StyleSheet.create({
  cardWrap: {
    width: 160,
    marginRight: spacing.cardGap,
  },
  rowWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.screenPadding,
  },
  rowMeta: {
    flex: 1,
    marginLeft: spacing.md,
  },
  mtSm: {
    marginTop: spacing.sm,
  },
  mtXs: {
    marginTop: spacing.xs,
  },
});
