import { Platform } from 'react-native';

/**
 * Strict Apple Music Liquid Glass Design Tokens
 */
export const palette = {
  background: '#08090D',
  backgroundElevated: '#11131A',
  glassFill: 'rgba(255,255,255,0.08)',
  glassFillStrong: 'rgba(255,255,255,0.14)',
  glassBorderLight: 'rgba(255,255,255,0.22)',
  glassBorderDim: 'rgba(255,255,255,0.06)',
  textPrimary: '#FFFFFF',
  textSecondary: 'rgba(255,255,255,0.62)',
  textTertiary: 'rgba(255,255,255,0.38)',
  accent: '#FA2D55',
  accentDark: '#D7002D',
  accentLight: '#FF6482',
  accentGlow: 'rgba(250,45,85,0.28)',
  overlay: 'rgba(8,9,13,0.72)',
  scrimTop: 'rgba(8,9,13,0.42)',
  scrimMid: 'rgba(8,9,13,0.68)',
  scrimBottom: 'rgba(8,9,13,0.92)',
  shadow: 'rgba(0,0,0,0.35)',
  ripple: 'rgba(255,255,255,0.18)',
  emerald: '#30D158',
  amber: '#FFD60A',
  indigo: '#5E5CE6',
  cyan: '#32ADE6',
  purple: '#BF5AF2',
  orange: '#FF9F0A',
  teal: '#64D2FF',
  pink: '#FF375F',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
  screenPadding: 20,
  sectionGap: 28,
  cardGap: 14,
  navMargin: 16,
  navBottomOffset: 12,
  navHeight: 66,
  navMaxWidth: 420,
  miniPlayerHeight: 60,
  miniPlayerGap: 8,
} as const;

export const radii = {
  thumb: 8,
  sm: 10,
  md: 16,
  artwork: 20,
  card: 24,
  largeCard: 28,
  sheetTop: 32,
  sheet: 32,
  pill: 9999,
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
    fontWeight: '700' as const,
    letterSpacing: -0.5,
  },
  title: {
    fontFamily,
    fontSize: 22,
    fontWeight: '600' as const,
    letterSpacing: -0.3,
  },
  sectionHeader: {
    fontFamily,
    fontSize: 22,
    fontWeight: '600' as const,
    letterSpacing: -0.3,
  },
  headline: {
    fontFamily,
    fontSize: 17,
    fontWeight: '600' as const,
  },
  body: {
    fontFamily,
    fontSize: 15,
    fontWeight: '400' as const,
  },
  bodySemibold: {
    fontFamily,
    fontSize: 15,
    fontWeight: '600' as const,
  },
  subhead: {
    fontFamily,
    fontSize: 15,
    fontWeight: '600' as const,
  },
  caption: {
    fontFamily,
    fontSize: 12,
    fontWeight: '400' as const,
  },
  tabLabel: {
    fontFamily,
    fontSize: 11,
    fontWeight: '500' as const,
  },
  lyricActive: {
    fontFamily,
    fontSize: 28,
    fontWeight: '700' as const,
    letterSpacing: -0.4,
  },
  eqValue: {
    fontFamily,
    fontSize: 10,
    fontWeight: '700' as const,
  },
} as const;

export const shadows = {
  glass: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 10,
  },
  artwork: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.42,
    shadowRadius: 20,
    elevation: 12,
  },
  accentGlow: {
    shadowColor: palette.accent,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 8,
  },
} as const;

export const glassTokens = {
  blurRadius: 28,
  artworkBlurRadius: 64,
  saturation: 1.6,
  minTouchSize: 44,
  pressScale: 0.95,
  disabledOpacity: 0.4,
  springDuration: 360,
  springTension: 210,
  springFriction: 17,
  bottomContentClearance:
    spacing.navHeight +
    spacing.navBottomOffset +
    spacing.miniPlayerHeight +
    spacing.miniPlayerGap +
    spacing.lg,
} as const;
