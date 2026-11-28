import React, { useRef } from 'react';
import {
  Animated,
  Pressable,
  StyleProp,
  StyleSheet,
  View,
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
  glossy?: boolean;
}

/**
 * Liquid Glass interactive button with 3D top specular sheen, spring squish,
 * expanding water ripple, and optional light haptic tap.
 */
export const WaterButton: React.FC<WaterButtonProps> = ({
  children,
  onPress,
  disabled = false,
  style,
  rippleColor,
  hitSlop,
  scaleTo = 0.95,
  haptic = false,
  glossy = false,
}) => {
  const { colors, isDark, reduceMotion } = useTheme();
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
          disabled && styles.disabledState,
          {
            opacity: opacityAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {glossy && (
          <View
            pointerEvents="none"
            style={[
              styles.glossOverlay,
              isDark ? styles.glossDark : styles.glossLight,
            ]}
          />
        )}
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
  disabledState: {
    opacity: 0.4,
  },
  glossOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '46%',
  },
  glossDark: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  glossLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
  },
  ripple: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 999,
  },
});

export default WaterButton;
