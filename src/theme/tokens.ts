import { Platform } from 'react-native';

/**
 * 8px Spacing Grid & Liquid Glass Design Tokens
 */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
} as const;

export const radii = {
  thumb: 8,
  sm: 12,
  md: 16,
  card: 24,
  artwork: 28,
  sheet: 28,
  pill: 999,
} as const;

export const fontFamily = Platform.select({
  ios: 'SF Pro Display',
  android: 'sans-serif',
  default: 'system-ui',
});

export const typography = {
  largeTitle: {
    fontFamily,
    fontSize: 34,
    fontWeight: '800' as const,
    letterSpacing: -0.8,
  },
  sectionHeader: {
    fontFamily,
    fontSize: 21,
    fontWeight: '700' as const,
    letterSpacing: -0.4,
  },
  body: {
    fontFamily,
    fontSize: 16,
    fontWeight: '500' as const,
  },
  subhead: {
    fontFamily,
    fontSize: 15,
    fontWeight: '600' as const,
  },
  caption: {
    fontFamily,
    fontSize: 13,
    fontWeight: '500' as const,
  },
} as const;

export const glassTokens = {
  blurRadius: 40,
  minTouchSize: 44,
  pressScale: 0.96,
  springTension: 220,
  springFriction: 16,
} as const;
