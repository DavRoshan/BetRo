export interface ThemeColors {
  // Brand & Canvas
  background: string;
  secondaryBackground: string;
  surface: string;
  surfaceElevated: string;
  surfaceHighlight: string;
  card: string;
  cardBorder: string;

  // Apple Music Primary Accent
  primary: string;
  primaryDark: string;
  primaryLight: string;
  primaryGlow: string;

  // Secondary Liquid Glass Accent
  secondary: string;
  secondaryDark: string;
  secondaryLight: string;
  secondaryGlow: string;

  // Complementary Accents
  accentPink: string;
  accentEmerald: string;
  accentAmber: string;
  accentRose: string;

  // Text Hierarchy
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textDisabled: string;

  // Glassmorphism & Borders
  border: string;
  borderLight: string;
  divider: string;
  overlay: string;
  glassBackground: string;
  glassStrong: string;
  glassBorder: string;
  glassSpecular: string;
  orbPrimary: string;
  orbSecondary: string;
  waterRipple: string;
  shadowColor: string;

  // Playback & Status
  playerProgressTrack: string;
  playerProgressActive: string;
  activeTabIcon: string;
  inactiveTabIcon: string;
}

// Premium Dark Liquid Glass (#08090D + #11131A + #FA2D55)
export const darkColors: ThemeColors = {
  background: '#08090D',
  secondaryBackground: '#11131A',
  surface: 'rgba(255, 255, 255, 0.07)',
  surfaceElevated: 'rgba(255, 255, 255, 0.09)',
  surfaceHighlight: 'rgba(255, 255, 255, 0.12)',
  card: 'rgba(255, 255, 255, 0.07)',
  cardBorder: 'rgba(255, 255, 255, 0.13)',

  primary: '#FA2D55',
  primaryDark: '#D7002D',
  primaryLight: '#FF6482',
  primaryGlow: 'rgba(250, 45, 85, 0.24)',

  secondary: '#FF6482',
  secondaryDark: '#FA2D55',
  secondaryLight: '#FF9BB0',
  secondaryGlow: 'rgba(255, 100, 130, 0.20)',

  accentPink: '#FA2D55',
  accentEmerald: '#30D158',
  accentAmber: '#FFD60A',
  accentRose: '#FA2D55',

  textPrimary: '#FFFFFF',
  textSecondary: '#A1A1AA',
  textMuted: '#71717A',
  textDisabled: '#3F3F46',

  border: 'rgba(255, 255, 255, 0.13)',
  borderLight: 'rgba(255, 255, 255, 0.24)',
  divider: 'rgba(255, 255, 255, 0.08)',
  overlay: 'rgba(8, 9, 13, 0.78)',
  glassBackground: 'rgba(255, 255, 255, 0.07)',
  glassStrong: 'rgba(17, 19, 26, 0.88)',
  glassBorder: 'rgba(255, 255, 255, 0.13)',
  glassSpecular: 'rgba(255, 255, 255, 0.28)',
  orbPrimary: 'rgba(250, 45, 85, 0.20)',
  orbSecondary: 'rgba(139, 92, 246, 0.14)',
  waterRipple: 'rgba(255, 100, 130, 0.36)',
  shadowColor: '#000000',

  playerProgressTrack: 'rgba(255, 255, 255, 0.18)',
  playerProgressActive: '#FA2D55',
  activeTabIcon: '#FA2D55',
  inactiveTabIcon: '#A1A1AA',
};

// Milk White Light Liquid Glass
export const lightColors: ThemeColors = {
  background: '#F9F9FB',
  secondaryBackground: '#FFFFFF',
  surface: 'rgba(255, 255, 255, 0.82)',
  surfaceElevated: 'rgba(255, 255, 255, 0.88)',
  surfaceHighlight: 'rgba(0, 0, 0, 0.05)',
  card: 'rgba(255, 255, 255, 0.84)',
  cardBorder: 'rgba(255, 255, 255, 0.96)',

  primary: '#FA2D55',
  primaryDark: '#D7002D',
  primaryLight: '#FF4F70',
  primaryGlow: 'rgba(250, 45, 85, 0.14)',

  secondary: '#FF4F70',
  secondaryDark: '#FA2D55',
  secondaryLight: '#FF859D',
  secondaryGlow: 'rgba(250, 45, 85, 0.12)',

  accentPink: '#FA2D55',
  accentEmerald: '#34C759',
  accentAmber: '#FF9F0A',
  accentRose: '#FA2D55',

  textPrimary: '#09090B',
  textSecondary: '#52525B',
  textMuted: '#71717A',
  textDisabled: '#A1A1AA',

  border: 'rgba(60, 60, 67, 0.12)',
  borderLight: 'rgba(255, 255, 255, 0.98)',
  divider: 'rgba(60, 60, 67, 0.09)',
  overlay: 'rgba(0, 0, 0, 0.32)',
  glassBackground: 'rgba(255, 255, 255, 0.84)',
  glassStrong: 'rgba(255, 255, 255, 0.94)',
  glassBorder: 'rgba(255, 255, 255, 0.98)',
  glassSpecular: 'rgba(60, 60, 67, 0.16)',
  orbPrimary: 'rgba(250, 45, 85, 0.10)',
  orbSecondary: 'rgba(139, 92, 246, 0.08)',
  waterRipple: 'rgba(250, 45, 85, 0.22)',
  shadowColor: '#8E8E93',

  playerProgressTrack: 'rgba(60, 60, 67, 0.14)',
  playerProgressActive: '#FA2D55',
  activeTabIcon: '#FA2D55',
  inactiveTabIcon: '#71717A',
};

export const colors = darkColors;
