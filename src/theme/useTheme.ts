import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { useAppSelector } from '../store';
import { darkColors, ThemeColors } from './colors';
import { ThemeMode } from '../store/slices/settingsSlice';

export const useTheme = (): {
  colors: ThemeColors;
  isDark: boolean;
  themeMode: ThemeMode;
  reduceMotion: boolean;
  reduceTransparency: boolean;
} => {
  const themeMode = useAppSelector(state => state.settings.theme);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [reduceTransparency, setReduceTransparency] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then(setReduceMotion)
      .catch(() => {});
    AccessibilityInfo.isReduceTransparencyEnabled?.()
      .then(setReduceTransparency)
      .catch(() => {});

    const motionSub = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduceMotion
    );
    const transSub = AccessibilityInfo.addEventListener?.(
      'reduceTransparencyChanged' as any,
      setReduceTransparency
    );

    return () => {
      motionSub.remove();
      transSub?.remove?.();
    };
  }, []);

  // Dark Liquid Glass theme only per strict spec
  const resolvedColors: ThemeColors = reduceTransparency
    ? {
        ...darkColors,
        glassFill: darkColors.backgroundElevated,
        glassFillStrong: darkColors.backgroundElevated,
        glassBackground: darkColors.backgroundElevated,
        glassStrong: darkColors.backgroundElevated,
        surface: darkColors.backgroundElevated,
        card: darkColors.backgroundElevated,
      }
    : darkColors;

  return {
    colors: resolvedColors,
    isDark: true,
    themeMode,
    reduceMotion,
    reduceTransparency,
  };
};

export default useTheme;
