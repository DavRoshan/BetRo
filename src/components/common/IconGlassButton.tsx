import React from 'react';
import {
  GestureResponderEvent,
  Insets,
  StyleProp,
  StyleSheet,
  ViewStyle,
} from 'react-native';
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
  hitSlop?: Insets;
  accessibilityLabel?: string;
}

/**
 * 44x44 circular Liquid Glass icon button with specular border and spring press.
 */
export const IconGlassButton: React.FC<IconGlassButtonProps> = ({
  icon,
  onPress,
  size = glassTokens.minTouchSize,
  active = false,
  disabled = false,
  style,
  hitSlop,
}) => {
  const { colors } = useTheme();
  const resolvedSize = Math.max(size, glassTokens.minTouchSize);

  return (
    <WaterButton
      onPress={onPress}
      disabled={disabled}
      hitSlop={hitSlop}
      glossy
      haptic
      style={[
        styles.button,
        {
          width: resolvedSize,
          height: resolvedSize,
          borderRadius: radii.pill,
          backgroundColor: active ? colors.glassFillStrong : colors.glassFill,
          borderTopColor: active ? colors.accent : colors.glassBorderLight,
          borderLeftColor: active ? colors.accent : colors.glassBorderLight,
          borderRightColor: colors.glassBorderDim,
          borderBottomColor: colors.glassBorderDim,
        },
        disabled && styles.disabled,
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
    ...shadows.glass,
  },
  disabled: {
    opacity: glassTokens.disabledOpacity,
  },
});

export default IconGlassButton;
