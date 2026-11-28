import { useEffect, useState } from 'react';
import { AccessibilityInfo, useColorScheme } from 'react-native';
import { useAppSelector } from '../store';
import { darkColors, lightColors, ThemeColors } from './colors';
import { ThemeMode } from '../store/slices/settingsSlice';

export const useTheme = (): {
  colors: ThemeColors;
  isDark: boolean;
  themeMode: ThemeMode;
  reduceMotion: boolean;
  reduceTransparency: boolean;
} => {
  const themeMode = useAppSelector(state => state.settings.theme);
  const systemScheme = useColorScheme();
  const [reduceMotion, setReduceMotion] = useState(false);
  const [reduceTransparency, setReduceTransparency] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion).catch(() => {});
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

  const isDark =
    themeMode === 'system' ? systemScheme !== 'light' : themeMode === 'dark';

  const baseColors = isDark ? darkColors : lightColors;
  const resolvedColors: ThemeColors = reduceTransparency
    ? {
        ...baseColors,
        glassBackground: baseColors.solidSurface,
        glassStrong: baseColors.solidSurface,
        surface: baseColors.solidSurface,
        card: baseColors.solidSurface,
      }
    : baseColors;

  return {
    colors: resolvedColors,
    isDark,
    themeMode,
    reduceMotion,
    reduceTransparency,
  };
};

export default useTheme;
