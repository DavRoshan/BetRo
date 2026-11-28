import React from 'react';
import {
  GestureResponderEvent,
  Insets,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../../theme/useTheme';
import { glassTokens, radii, shadows, spacing, typography } from '../../theme/tokens';
import WaterButton from './WaterButton';

interface PrimaryButtonProps {
  title?: string;
  children?: React.ReactNode;
  icon?: React.ReactNode;
  onPress?: (event: GestureResponderEvent) => void;
  dynamicAccent?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  hitSlop?: Insets;
}

/**
 * Primary Liquid Glass pill button: height 48, solid accent (or dynamicAccent),
 * white bold text, soft accent-colored glow.
 */
export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  title,
  children,
  icon,
  onPress,
  dynamicAccent,
  disabled = false,
  style,
  hitSlop,
}) => {
  const { colors } = useTheme();
  const fill = dynamicAccent || colors.accent;

  return (
    <WaterButton
      onPress={onPress}
      disabled={disabled}
      hitSlop={hitSlop}
      glossy
      haptic
      rippleColor={colors.waterRipple}
      style={[
        styles.base,
        {
          backgroundColor: fill,
          borderTopColor: colors.glassBorderLight,
          borderLeftColor: colors.glassBorderLight,
          borderRightColor: colors.glassBorderDim,
          borderBottomColor: colors.glassBorderDim,
          shadowColor: fill,
        },
        disabled && styles.disabled,
        style,
      ]}
    >
      {icon}
      {title ? (
        <Text style={[styles.label, { color: colors.textPrimary }]}>{title}</Text>
      ) : (
        children
      )}
    </WaterButton>
  );
};

const styles = StyleSheet.create({
  base: {
    height: 48,
    minWidth: glassTokens.minTouchSize,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radii.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.lg,
    ...shadows.accentGlow,
  },
  label: {
    ...typography.bodySemibold,
    fontWeight: '700',
  },
  disabled: {
    opacity: glassTokens.disabledOpacity,
  },
});

export default PrimaryButton;
