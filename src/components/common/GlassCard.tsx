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
 * Liquid Glass frosted card: glassFill, radius 24, padding 16,
 * 1px top-left bright / bottom-right dim border, and soft ambient shadow.
 */
export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  style,
  strong = false,
  noPadding = false,
}) => {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.card,
        !noPadding && styles.padded,
        {
          backgroundColor: strong ? colors.glassFillStrong : colors.glassFill,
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
    ...shadows.glass,
  },
  padded: {
    padding: spacing.md,
  },
});

export default GlassCard;
