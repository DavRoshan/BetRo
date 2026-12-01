import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleProp, ViewStyle } from 'react-native';
import { useTheme } from './useTheme';

/**
 * GSAP-inspired GPU easing curves & spring presets for React Native Animated.
 */
export const gsapCurves = {
  power3Out: Easing.bezier(0.22, 1, 0.36, 1),
  power2InOut: Easing.bezier(0.45, 0, 0.55, 1),
  backOut: Easing.bezier(0.34, 1.56, 0.64, 1),
} as const;

interface StaggerRevealProps {
  children: React.ReactNode;
  index?: number;
  delayMs?: number;
  distance?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * GSAP-style staggered entrance animation (power3.out slide + fade).
 */
export const StaggerReveal: React.FC<StaggerRevealProps> = ({
  children,
  index = 0,
  delayMs = 45,
  distance = 14,
  style,
}) => {
  const { reduceMotion } = useTheme();
  const opacity = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  const translateY = useRef(
    new Animated.Value(reduceMotion ? 0 : distance)
  ).current;

  useEffect(() => {
    if (reduceMotion) {
      opacity.setValue(1);
      translateY.setValue(0);
      return;
    }
    const delay = Math.min(index, 8) * delayMs;
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 360,
        delay,
        easing: gsapCurves.power3Out,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 420,
        delay,
        easing: gsapCurves.power3Out,
        useNativeDriver: true,
      }),
    ]).start();
  }, [index, delayMs, reduceMotion, opacity, translateY]);

  return (
    <Animated.View style={[style, { opacity, transform: [{ translateY }] }]}>
      {children}
    </Animated.View>
  );
};
