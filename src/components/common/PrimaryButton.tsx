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
  inverted?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

/**
 * Spec PrimaryButton: pill, solid accent (or inverted high-contrast white/dark pill),
 * bold text, soft glow, height 48.
 */
export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  title,
  children,
  icon,
  onPress,
  dynamicAccent,
  inverted = false,
  disabled = false,
  style,
  accessibilityLabel,
}) => {
  const { colors } = useTheme();
  const fill = inverted ? colors.textPrimary : dynamicAccent || colors.accent;
  const labelColor = inverted ? colors.background : colors.textPrimary;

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
        <Text style={[styles.label, { color: labelColor }]}>{title}</Text>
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
