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

const OUTER_KEYS = new Set([
  'flex',
  'flexGrow',
  'flexShrink',
  'flexBasis',
  'alignSelf',
  'margin',
  'marginTop',
  'marginBottom',
  'marginLeft',
  'marginRight',
  'marginHorizontal',
  'marginVertical',
  'position',
  'top',
  'bottom',
  'left',
  'right',
  'zIndex',
]);

/**
 * Liquid Glass interactive wrapper with press scale 0.95, brightness boost,
 * soft water ripple, and spring release.
 * Splits outer flex/margin/positioning styles onto Pressable so inner
 * Animated.View never collapses inside row/column parents.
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

  const flatStyle = (StyleSheet.flatten(style) || {}) as Record<string, any>;
  const outerStyle: Record<string, any> = {};
  const innerStyle: Record<string, any> = {};

  Object.keys(flatStyle).forEach(key => {
    if (OUTER_KEYS.has(key)) {
      outerStyle[key] = flatStyle[key];
    } else {
      innerStyle[key] = flatStyle[key];
    }
  });

  if (flatStyle.width !== undefined) {
    outerStyle.width = flatStyle.width;
  }

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      hitSlop={hitSlop}
      style={outerStyle as ViewStyle}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
    >
      <Animated.View
        style={[
          styles.wrapper,
          innerStyle as ViewStyle,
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
