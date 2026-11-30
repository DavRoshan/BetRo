import React from 'react';
import { StyleProp, StyleSheet, ViewStyle, Insets, GestureResponderEvent } from 'react-native';
import { useTheme } from '../../theme/useTheme';
import { radii, shadows, spacing } from '../../theme/tokens';
import WaterButton from './WaterButton';

interface GlassButtonProps {
  children: React.ReactNode;
  onPress?: (event: GestureResponderEvent) => void;
  variant?: 'glass' | 'accent';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  hitSlop?: Insets;
  accessibilityLabel?: string;
}

/**
 * Spec GlassButton (secondary): pill, glassFill, 1px gradient border,
 * height 44, horizontal padding 20.
 */
export const GlassButton: React.FC<GlassButtonProps> = ({
  children,
  onPress,
  variant = 'glass',
  disabled = false,
  style,
  hitSlop,
  accessibilityLabel,
}) => {
  const { colors, reduceTransparency } = useTheme();
  const isAccent = variant === 'accent';

  return (
    <WaterButton
      onPress={onPress}
      disabled={disabled}
      hitSlop={hitSlop}
      glossy={!reduceTransparency}
      haptic
      accessibilityLabel={accessibilityLabel}
      rippleColor={isAccent ? colors.waterRipple : undefined}
      style={[
        styles.base,
        isAccent ? shadows.accentGlow : shadows.glass,
        {
          backgroundColor: isAccent
            ? colors.accent
            : reduceTransparency
            ? colors.backgroundElevated
            : colors.glassFill,
          borderTopColor: colors.glassBorderLight,
          borderLeftColor: colors.glassBorderLight,
          borderRightColor: isAccent ? colors.accent : colors.glassBorderDim,
          borderBottomColor: isAccent ? colors.accent : colors.glassBorderDim,
        },
        style,
      ]}
    >
      {children}
    </WaterButton>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    borderWidth: 1,
    height: 44,
    paddingHorizontal: spacing.screenPadding,
    gap: spacing.sm,
  },
});

export default GlassButton;
