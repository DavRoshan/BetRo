import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { useTheme } from '../../theme/useTheme';
import { radii, shadows, spacing } from '../../theme/tokens';

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  strong?: boolean;
  noPadding?: boolean;
}

/**
 * Spec GlassCard: glassFill, 1px top-left/bottom-right gradient border,
 * radius 24, padding 16, soft 0 8px 32px shadow.
 */
export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  style,
  strong = false,
  noPadding = false,
}) => {
  const { colors, reduceTransparency } = useTheme();

  return (
    <View
      style={[
        styles.card,
        !noPadding && styles.padded,
        shadows.glass,
        {
          backgroundColor: reduceTransparency
            ? colors.backgroundElevated
            : strong
            ? colors.glassFillStrong
            : colors.glassFill,
          borderTopColor: colors.glassBorderLight,
          borderLeftColor: colors.glassBorderLight,
          borderRightColor: colors.glassBorderDim,
          borderBottomColor: colors.glassBorderDim,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.card,
    borderWidth: 1,
    overflow: 'hidden',
  },
  padded: {
    padding: spacing.md,
  },
});

export default GlassCard;
