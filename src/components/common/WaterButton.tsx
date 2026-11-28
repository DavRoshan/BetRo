import React, { useRef } from 'react';
import {
  Animated,
  Pressable,
  StyleProp,
  StyleSheet,
  ViewStyle,
  Insets,
  GestureResponderEvent,
  Vibration,
} from 'react-native';
import { useTheme } from '../../theme/useTheme';
import { glassTokens } from '../../theme/tokens';

interface WaterButtonProps {
  children: React.ReactNode;
  onPress?: (event: GestureResponderEvent) => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  rippleColor?: string;
  hitSlop?: Insets;
  scaleTo?: number;
  haptic?: boolean;
}

/**
 * Liquid Glass interactive button with spring squish, expanding water ripple,
 * subtle brightness press feedback, and optional light haptic tap.
 */
export const WaterButton: React.FC<WaterButtonProps> = ({
  children,
  onPress,
  disabled = false,
  style,
  rippleColor,
  hitSlop,
  scaleTo = glassTokens.pressScale,
  haptic = false,
}) => {
  const { colors, reduceMotion } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;
  const rippleScale = useRef(new Animated.Value(0.2)).current;
  const rippleOpacity = useRef(new Animated.Value(0)).current;

  const triggerWaterRipple = () => {
    if (reduceMotion) {return;}
    rippleScale.setValue(0.2);
    rippleOpacity.setValue(0.55);

    Animated.parallel([
      Animated.timing(rippleScale, {
        toValue: 1.9,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.timing(rippleOpacity, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handlePressIn = () => {
    if (haptic) {
      try {
        Vibration.vibrate(8);
      } catch (_e) {}
    }
    if (!reduceMotion) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: scaleTo,
          useNativeDriver: true,
          speed: 40,
          bounciness: 6,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0.86,
          duration: 90,
          useNativeDriver: true,
        }),
      ]).start();
    }
    triggerWaterRipple();
  };

  const handlePressOut = () => {
    if (reduceMotion) {return;}
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: glassTokens.springTension,
        friction: glassTokens.springFriction,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 140,
        useNativeDriver: true,
      }),
    ]).start();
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
          {
            opacity: opacityAnim,
            transform: [{ scale: scaleAnim }],
          },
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
