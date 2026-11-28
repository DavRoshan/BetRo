import React from 'react';
import { StyleProp, StyleSheet, ViewStyle, Insets, GestureResponderEvent } from 'react-native';
import { useTheme } from '../../theme/useTheme';
import WaterButton from './WaterButton';

interface GlassButtonProps {
  children: React.ReactNode;
  onPress?: (event: GestureResponderEvent) => void;
  variant?: 'glass' | 'accent';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  hitSlop?: Insets;
}

/**
 * Liquid Glass interactive button with water-drop ripple and spring squish.
 */
export const GlassButton: React.FC<GlassButtonProps> = ({
  children,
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
      rippleColor={isAccent ? 'rgba(255, 255, 255, 0.45)' : undefined}
      style={[
        styles.base,
        {
          backgroundColor: isAccent ? colors.primary : colors.glassBackground,
          borderColor: isAccent ? colors.primary : colors.glassBorder,
          shadowColor: isAccent ? colors.primary : colors.shadowColor,
        },
        disabled && styles.disabled,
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
    borderRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingVertical: 11,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 5,
  },
  disabled: {
    opacity: 0.45,
  },
});

export default GlassButton;
