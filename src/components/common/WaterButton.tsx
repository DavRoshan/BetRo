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
import { glassTokens, radii } from '../../theme/tokens';

export interface WaterButtonProps {
  children: React.ReactNode;
  onPress?: (event: GestureResponderEvent) => void;
  onLongPress?: (event: GestureResponderEvent) => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  rippleColor?: string;
  hitSlop?: Insets;
  scaleTo?: number;
  haptic?: boolean;
  glossy?: boolean;
  accessibilityLabel?: string;
}

/**
 * Liquid Glass interactive wrapper with press scale 0.95, brightness boost,
 * soft water ripple, and spring release.
 */
export const WaterButton: React.FC<WaterButtonProps> = ({
  children,
  onPress,
  onLongPress,
  disabled = false,
  style,
  rippleColor,
  hitSlop,
  scaleTo = glassTokens.pressScale,
  haptic = false,
  glossy = false,
  accessibilityLabel,
}) => {
  const { colors, reduceMotion } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;
  const rippleScale = useRef(new Animated.Value(0.2)).current;
  const rippleOpacity = useRef(new Animated.Value(0)).current;

  const triggerWaterRipple = () => {
    if (reduceMotion) {
      return;
    }
    rippleScale.setValue(0.2);
    rippleOpacity.setValue(0.5);

    Animated.parallel([
      Animated.timing(rippleScale, {
        toValue: 1.9,
        duration: glassTokens.motionDuration,
        useNativeDriver: true,
      }),
      Animated.timing(rippleOpacity, {
        toValue: 0,
        duration: glassTokens.motionDuration,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handlePressIn = () => {
    if (disabled) {
      return;
    }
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
          tension: glassTokens.springTension,
          friction: glassTokens.springFriction,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0.88,
          duration: 90,
          useNativeDriver: true,
        }),
      ]).start();
    }
    triggerWaterRipple();
  };

  const handlePressOut = () => {
    if (reduceMotion) {
      return;
    }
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

  const flatStyle = StyleSheet.flatten(style);
  const pressableFlexStyle =
    flatStyle && (flatStyle.flex !== undefined || flatStyle.width !== undefined)
      ? {
          ...(flatStyle.flex !== undefined ? { flex: flatStyle.flex } : {}),
          ...(flatStyle.width !== undefined ? { width: flatStyle.width } : {}),
        }
      : undefined;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      hitSlop={hitSlop}
      style={pressableFlexStyle}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
    >
      <Animated.View
        style={[
          styles.wrapper,
          style,
          disabled && styles.disabledState,
          {
            opacity: disabled ? glassTokens.disabledOpacity : opacityAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {glossy && (
          <View
            pointerEvents="none"
            style={[
              styles.glossOverlay,
              { backgroundColor: colors.glassFill },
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
    minHeight: glassTokens.minTouchSize,
    minWidth: glassTokens.minTouchSize,
  },
  disabledState: {
    opacity: glassTokens.disabledOpacity,
  },
  glossOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '46%',
  },
  ripple: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: radii.pill,
  },
});

export default WaterButton;
