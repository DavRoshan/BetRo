import React from 'react';
import { GestureResponderEvent, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../theme/useTheme';
import { glassTokens, radii, shadows } from '../../theme/tokens';
import WaterButton from './WaterButton';

interface IconGlassButtonProps {
  icon: React.ReactNode;
  onPress?: (event: GestureResponderEvent) => void;
  size?: number;
  active?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

/**
 * Spec IconGlassButton: 44x44 circle, glassFill, centered 20px icon.
 */
export const IconGlassButton: React.FC<IconGlassButtonProps> = ({
  icon,
  onPress,
  size = glassTokens.minTouchSize,
  active = false,
  disabled = false,
  style,
  accessibilityLabel,
}) => {
  const { colors, reduceTransparency } = useTheme();
  const resolvedSize = Math.max(size, glassTokens.minTouchSize);

  return (
    <WaterButton
      onPress={onPress}
      disabled={disabled}
      haptic
      glossy={!reduceTransparency}
      accessibilityLabel={accessibilityLabel}
      style={[
        styles.button,
        shadows.glass,
        {
          width: resolvedSize,
          height: resolvedSize,
          borderRadius: radii.pill,
          backgroundColor: active
            ? colors.accentSoft
            : reduceTransparency
            ? colors.backgroundElevated
            : colors.glassFill,
          borderTopColor: active ? colors.accent : colors.glassBorderLight,
          borderLeftColor: active ? colors.accent : colors.glassBorderLight,
          borderRightColor: active ? colors.accent : colors.glassBorderDim,
          borderBottomColor: active ? colors.accent : colors.glassBorderDim,
        },
        style,
      ]}
    >
      {icon}
    </WaterButton>
  );
};

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});

export default IconGlassButton;
