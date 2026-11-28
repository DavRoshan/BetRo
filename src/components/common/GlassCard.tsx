import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { useTheme } from '../../theme/useTheme';
import { radii } from '../../theme/tokens';

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  strong?: boolean;
}

/**
 * Reusable iOS Liquid Glass frosted card with top-left specular edge highlight.
 */
export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  style,
  strong = false,
}) => {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: strong ? colors.glassStrong : colors.glassBackground,
          borderTopColor: colors.glassBorderTop,
          borderLeftColor: colors.glassBorderTop,
          borderRightColor: colors.glassBorderBottom,
          borderBottomColor: colors.glassBorderBottom,
          shadowColor: colors.shadowColor,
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
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 6,
  },
});

export default GlassCard;
