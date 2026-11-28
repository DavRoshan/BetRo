import React from 'react';
import {
  StyleProp,
  StyleSheet,
  ViewStyle,
  Insets,
  GestureResponderEvent,
  Text,
} from 'react-native';
import { useTheme } from '../../theme/useTheme';
import { glassTokens, radii, shadows, spacing, typography } from '../../theme/tokens';
import WaterButton from './WaterButton';

interface GlassButtonProps {
  children?: React.ReactNode;
  title?: string;
  icon?: React.ReactNode;
  onPress?: (event: GestureResponderEvent) => void;
  variant?: 'glass' | 'accent';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  hitSlop?: Insets;
}

/**
 * Secondary Liquid Glass pill button: height 44, horizontal padding 20,
 * glass fill, 1px gradient border, white 15px semibold text.
 */
export const GlassButton: React.FC<GlassButtonProps> = ({
  children,
  title,
  icon,
  onPress,
  variant = 'glass',
  disabled = false,
  style,
  hitSlop,
}) => {
  const { colors } = useTheme();
  const isAccent = variant === 'accent';

  return (
    <WaterButton
      onPress={onPress}
      disabled={disabled}
      hitSlop={hitSlop}
      glossy
      haptic
      rippleColor={isAccent ? colors.waterRipple : undefined}
      style={[
        styles.base,
        {
          backgroundColor: isAccent ? colors.accent : colors.glassFill,
          borderTopColor: isAccent ? colors.glassBorderLight : colors.glassBorderLight,
          borderLeftColor: isAccent ? colors.glassBorderLight : colors.glassBorderLight,
          borderRightColor: isAccent ? colors.primaryDark : colors.glassBorderDim,
          borderBottomColor: isAccent ? colors.primaryDark : colors.glassBorderDim,
        },
        isAccent ? shadows.accentGlow : shadows.glass,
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
    minHeight: 44,
    minWidth: glassTokens.minTouchSize,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radii.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.screenPadding,
  },
  label: {
    ...typography.bodySemibold,
  },
  disabled: {
    opacity: glassTokens.disabledOpacity,
  },
});

export default GlassButton;
