import React, { useRef, useState } from 'react';
import {
  Animated,
  GestureResponderEvent,
  Insets,
  LayoutChangeEvent,
  Pressable,
  StyleProp,
  StyleSheet,
  Vibration,
  View,
  ViewStyle,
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
 * Spec 5.12 WaterDropTap / WaterButton:
 * Expands a double-ring water-drop ripple from the exact touch point (locationX, locationY),
 * squishes to 0.95 with spring release, and honors Appearance + Reduce Motion + Haptics settings.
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
  const { colors, reduceMotion, appearance, hapticsEnabled } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;

  const ring1Scale = useRef(new Animated.Value(0)).current;
  const ring1Opacity = useRef(new Animated.Value(0)).current;
  const ring2Scale = useRef(new Animated.Value(0)).current;
  const ring2Opacity = useRef(new Animated.Value(0)).current;

  const [size, setSize] = useState({ width: 80, height: 48 });
  const [touchOrigin, setTouchOrigin] = useState({ x: 40, y: 24 });

  const intensityMultiplier =
    appearance.waterRippleIntensity === 'subtle'
      ? 0.65
      : appearance.waterRippleIntensity === 'strong'
      ? 1.35
      : 1;

  const triggerWaterRipple = (x: number, y: number) => {
    if (reduceMotion || !appearance.waterRippleEnabled) {
      return;
    }
    setTouchOrigin({ x, y });
    ring1Scale.setValue(0.15);
    ring1Opacity.setValue(Math.min(0.85, 0.55 * intensityMultiplier));
    ring2Scale.setValue(0.1);
    ring2Opacity.setValue(Math.min(0.7, 0.38 * intensityMultiplier));

    Animated.parallel([
      Animated.timing(ring1Scale, {
        toValue: 1,
        duration: 480,
        useNativeDriver: true,
      }),
      Animated.timing(ring1Opacity, {
        toValue: 0,
        duration: 480,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.delay(70),
        Animated.parallel([
          Animated.timing(ring2Scale, {
            toValue: 0.85,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(ring2Opacity, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
        ]),
      ]),
    ]).start();
  };

  const handlePressIn = (e: GestureResponderEvent) => {
    if (disabled) {
      return;
    }
    if (haptic && hapticsEnabled) {
      try {
        Vibration.vibrate(8);
      } catch (_err) {}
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
    const lx = e.nativeEvent?.locationX ?? size.width / 2;
    const ly = e.nativeEvent?.locationY ?? size.height / 2;
    triggerWaterRipple(lx, ly);
  };

  const handlePressOut = () => {
    if (reduceMotion) {
      return;
    }
    Animated.parallel([
      Animated.sequence([
        Animated.spring(scaleAnim, {
          toValue: 1.025,
          useNativeDriver: true,
          tension: 280,
          friction: 14,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
          tension: glassTokens.springTension,
          friction: glassTokens.springFriction,
        }),
      ]),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 160,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setSize({ width, height });
    }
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

  const maxDim = Math.max(size.width, size.height, 48) * 2.1;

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
        onLayout={handleLayout}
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
            style={[styles.glossOverlay, { backgroundColor: colors.glassFill }]}
          />
        )}

        <Animated.View
          pointerEvents="none"
          style={[
            styles.dropletRing,
            {
              width: maxDim,
              height: maxDim,
              left: touchOrigin.x - maxDim / 2,
              top: touchOrigin.y - maxDim / 2,
              backgroundColor: rippleColor || colors.waterRipple,
              borderColor: colors.waterRippleEdge,
              opacity: ring1Opacity,
              transform: [{ scale: ring1Scale }],
            },
          ]}
        />
        <Animated.View
          pointerEvents="none"
          style={[
            styles.dropletRing,
            styles.dropletOuterRing,
            {
              width: maxDim,
              height: maxDim,
              left: touchOrigin.x - maxDim / 2,
              top: touchOrigin.y - maxDim / 2,
              borderColor: colors.waterRippleEdge,
              opacity: ring2Opacity,
              transform: [{ scale: ring2Scale }],
            },
          ]}
        />
        {children}
      </Animated.View>
    </Pressable>
  );
};

export const WaterDropTap = WaterButton;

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
  dropletRing: {
    position: 'absolute',
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  dropletOuterRing: {
    backgroundColor: 'transparent',
  },
});

export default WaterButton;
