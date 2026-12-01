import { useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, useColorScheme } from 'react-native';
import { useAppSelector } from '../store';
import { buildThemeColors, ThemeColors } from './colors';
import {
  AppearanceSettings,
  DEFAULT_APPEARANCE,
  ThemeMode,
} from '../store/slices/settingsSlice';

const DYNAMIC_PALETTE = [
  '#FA2D55',
  '#0A84FF',
  '#BF5AF2',
  '#FF9F0A',
  '#30D158',
  '#32ADE6',
];

const deriveDynamicAccent = (seed?: string): string => {
  if (!seed) {
    return '#C8FA1E';
  }
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 997;
  }
  return DYNAMIC_PALETTE[hash % DYNAMIC_PALETTE.length];
};

export const useTheme = (): {
  colors: ThemeColors;
  isDark: boolean;
  themeMode: ThemeMode;
  reduceMotion: boolean;
  reduceTransparency: boolean;
  appearance: AppearanceSettings;
  fontScale: number;
  roundnessScale: number;
  hapticsEnabled: boolean;
} => {
  const themeMode = useAppSelector(state => state.settings.theme);
  const appearance =
    useAppSelector(state => state.settings.appearance) || DEFAULT_APPEARANCE;
  const currentSong = useAppSelector(state => state.player.currentSong);
  const systemScheme = useColorScheme();
  const [osReduceMotion, setOsReduceMotion] = useState(false);
  const [osReduceTransparency, setOsReduceTransparency] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then(setOsReduceMotion)
      .catch(() => {});
    AccessibilityInfo.isReduceTransparencyEnabled?.()
      .then(setOsReduceTransparency)
      .catch(() => {});

    const motionSub = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setOsReduceMotion
    );
    const transSub = AccessibilityInfo.addEventListener?.(
      'reduceTransparencyChanged' as any,
      setOsReduceTransparency
    );

    return () => {
      motionSub.remove();
      transSub?.remove?.();
    };
  }, []);

  const isDark =
    themeMode === 'system' ? systemScheme !== 'light' : themeMode === 'dark';

  const reduceMotion =
    osReduceMotion ||
    appearance.animations === 'off' ||
    appearance.animations === 'reduced';
  const reduceTransparency = osReduceTransparency || appearance.reduceTransparency;

  const activeAccent = appearance.dynamicAccentEnabled
    ? deriveDynamicAccent(currentSong?.album || currentSong?.title)
    : appearance.accentColor || '#C8FA1E';

  const resolvedColors = useMemo(
    () => buildThemeColors(isDark, activeAccent, reduceTransparency),
    [isDark, activeAccent, reduceTransparency]
  );

  const fontScale =
    appearance.fontSize === 'small'
      ? 0.92
      : appearance.fontSize === 'large'
      ? 1.12
      : 1;

  const roundnessScale =
    appearance.roundness === 'compact'
      ? 0.65
      : appearance.roundness === 'round'
      ? 1.25
      : 1;

  return {
    colors: resolvedColors,
    isDark,
    themeMode,
    reduceMotion,
    reduceTransparency,
    appearance,
    fontScale,
    roundnessScale,
    hapticsEnabled: appearance.hapticsEnabled,
  };
};

export default useTheme;
