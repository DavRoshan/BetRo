/**
 * Apple Music Liquid Glass Design Tokens (Single Source of Truth)
 */
export const palette = {
  background: '#0D1107',
  backgroundElevated: '#151B0B',
  glassFill: 'rgba(255,255,255,0.06)',
  glassFillStrong: 'rgba(255,255,255,0.13)',
  glassDock: 'rgba(20,25,11,0.92)',
  glassBorderLight: 'rgba(255,255,255,0.16)',
  glassBorderDim: 'rgba(255,255,255,0.06)',
  textPrimary: '#FFFFFF',
  textSecondary: '#A8B09A',
  textTertiary: 'rgba(255,255,255,0.42)',
  accent: '#C8FA1E',
  accentGlow: 'rgba(200,250,30,0.36)',
  accentSoft: 'rgba(200,250,30,0.16)',

  // Scrims & overlays for text contrast over blurred artwork
  scrimLight: 'rgba(13,17,7,0.42)',
  scrimMedium: 'rgba(13,17,7,0.72)',
  scrimDark: 'rgba(13,17,7,0.94)',
  overlay: 'rgba(0,0,0,0.68)',
  shadow: '#000000',

  // Semantic & category accents (used in Settings icon badges & Search category tiles)
  emerald: '#30D158',
  amber: '#FF9F0A',
  indigo: '#5E5CE6',
  teal: '#32ADE6',
  purple: '#BF5AF2',
  coral: '#FF375F',
  whiteSoft: 'rgba(255,255,255,0.20)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  cardGap: 14,
  md: 16,
  screenPadding: 20,
  lg: 24,
  sectionGap: 28,
  xl: 32,
  xxl: 40,
  // Navigation & MiniPlayer geometry
  navBarHeight: 66,
  navBarSideMargin: 16,
  navBarBottomOffset: 12,
  navBarMaxWidth: 420,
  miniPlayerHeight: 60,
  miniPlayerGap: 8,
  floatingBottomClearance: 176,
} as const;

export const radii = {
  thumbnail: 8,
  miniArtwork: 10,
  sm: 12,
  md: 16,
  artwork: 20,
  card: 24,
  largeCard: 28,
  modal: 28,
  sheetTop: 32,
  pill: 999,
} as const;

export const fontFamily = 'NunitoSans-Regular';
export const headingFontFamily = 'BBHBogle-Regular';
export const semiboldFontFamily = 'NunitoSans-SemiBold';
export const boldFontFamily = 'NunitoSans-Bold';

export const typography = {
  largeTitle: {
    fontFamily: headingFontFamily,
    fontSize: 34,
    fontWeight: '400' as const,
    letterSpacing: -0.3,
  },
  title: {
    fontFamily: headingFontFamily,
    fontSize: 22,
    fontWeight: '400' as const,
    letterSpacing: -0.2,
  },
  headline: {
    fontFamily: semiboldFontFamily,
    fontSize: 17,
    fontWeight: '600' as const,
    letterSpacing: -0.2,
  },
  body: {
    fontFamily,
    fontSize: 15,
    fontWeight: '400' as const,
  },
  bodySemibold: {
    fontFamily: semiboldFontFamily,
    fontSize: 15,
    fontWeight: '600' as const,
  },
  caption: {
    fontFamily,
    fontSize: 12,
    fontWeight: '400' as const,
  },
  tabLabel: {
    fontFamily: semiboldFontFamily,
    fontSize: 12,
    fontWeight: '600' as const,
  },
  lyricsActive: {
    fontFamily: boldFontFamily,
    fontSize: 28,
    fontWeight: '700' as const,
    lineHeight: 38,
    letterSpacing: -0.4,
  },
} as const;

export const shadows = {
  glass: {
    shadowColor: palette.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 0,
  },
  artwork: {
    shadowColor: palette.shadow,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.45,
    shadowRadius: 28,
    elevation: 8,
  },
  accentGlow: {
    shadowColor: palette.accent,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 18,
    elevation: 6,
  },
} as const;

export const blurTokens = {
  card: 28,
  nav: 32,
  artwork: 64,
} as const;

export const glassTokens = {
  blurRadius: blurTokens.nav,
  minTouchSize: 44,
  pressScale: 0.95,
  disabledOpacity: 0.4,
  springTension: 210,
  springFriction: 18,
  motionDuration: 360,
} as const;
