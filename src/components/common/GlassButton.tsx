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
 * 3D Liquid Glass interactive button with specular top-left rim and water-drop ripple.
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
      glossy
      haptic
      rippleColor={isAccent ? 'rgba(255, 255, 255, 0.45)' : undefined}
      style={[
        styles.base,
        {
          backgroundColor: isAccent ? colors.primary : colors.glassBackground,
          borderTopColor: isAccent ? colors.glassSpecular : colors.glassBorderTop,
          borderLeftColor: isAccent ? colors.glassSpecular : colors.glassBorderTop,
          borderRightColor: isAccent ? colors.primaryDark : colors.glassBorderBottom,
          borderBottomColor: isAccent ? colors.primaryDark : colors.glassBorderBottom,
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
    borderRadius: 26,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 12,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 6,
  },
  disabled: {
    opacity: 0.45,
  },
});

export default GlassButton;
