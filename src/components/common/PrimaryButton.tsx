import React from 'react';
import {
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
  GestureResponderEvent,
} from 'react-native';
import { useTheme } from '../../theme/useTheme';
import { radii, shadows, spacing, typography } from '../../theme/tokens';
import WaterButton from './WaterButton';

interface PrimaryButtonProps {
  title?: string;
  children?: React.ReactNode;
  icon?: React.ReactNode;
  onPress?: (event: GestureResponderEvent) => void;
  dynamicAccent?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

/**
 * Spec PrimaryButton: pill, solid accent (or dynamicAccent), white bold text,
 * soft accent-colored glow, height 48.
 */
export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  title,
  children,
  icon,
  onPress,
  dynamicAccent,
  disabled = false,
  style,
  accessibilityLabel,
}) => {
  const { colors } = useTheme();
  const fill = dynamicAccent || colors.accent;

  return (
    <WaterButton
      onPress={onPress}
      disabled={disabled}
      glossy
      haptic
      accessibilityLabel={accessibilityLabel || title}
      rippleColor={colors.waterRipple}
      style={[
        styles.button,
        shadows.accentGlow,
        {
          backgroundColor: fill,
          shadowColor: fill,
          borderTopColor: colors.glassBorderLight,
          borderLeftColor: colors.glassBorderLight,
          borderRightColor: fill,
          borderBottomColor: fill,
        },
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
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    borderWidth: 1,
    height: 48,
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  label: {
    ...typography.bodySemibold,
    fontWeight: '700',
  },
});

export default PrimaryButton;
