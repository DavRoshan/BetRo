import React, { useRef } from 'react';
import {
  Animated,
  Pressable,
  StyleProp,
  StyleSheet,
  ViewStyle,
  Insets,
  GestureResponderEvent,
} from 'react-native';
import { useTheme } from '../../theme/useTheme';

interface WaterButtonProps {
  children: React.ReactNode;
  onPress?: (event: GestureResponderEvent) => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  rippleColor?: string;
  hitSlop?: Insets;
  scaleTo?: number;
}

/**
 * Interactive button with a liquid water-drop squish and expanding water ripple wave on tap.
 */
export const WaterButton: React.FC<WaterButtonProps> = ({
  children,
  onPress,
  disabled = false,
  style,
  rippleColor,
  hitSlop,
  scaleTo = 0.91,
}) => {
  const { colors } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const rippleScale = useRef(new Animated.Value(0.2)).current;
  const rippleOpacity = useRef(new Animated.Value(0)).current;

  const triggerWaterRipple = () => {
    rippleScale.setValue(0.2);
    rippleOpacity.setValue(0.6);

    Animated.parallel([
      Animated.timing(rippleScale, {
        toValue: 1.9,
        duration: 420,
        useNativeDriver: true,
      }),
      Animated.timing(rippleOpacity, {
        toValue: 0,
        duration: 420,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: scaleTo,
      useNativeDriver: true,
      speed: 40,
      bounciness: 6,
    }).start();
    triggerWaterRipple();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 260,
      friction: 11,
    }).start();
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      hitSlop={hitSlop}
    >
      <Animated.View
        style={[
          styles.wrapper,
          style,
          { transform: [{ scale: scaleAnim }] },
        ]}
      >
        <Animated.View
          pointerEvents="none"
          style={[
            styles.ripple,
            {
              backgroundColor: rippleColor || colors.waterRipple,
              opacity: rippleOpacity,
              transform: [{ scale: rippleScale }],
            },
          ]}
        />
        {children}
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    overflow: 'hidden',
    position: 'relative',
  },
  ripple: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 999,
  },
});

export default WaterButton;
