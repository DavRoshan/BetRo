export interface ThemeColors {
  // Brand & Canvas
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceHighlight: string;
  card: string;
  cardBorder: string;

  // Apple Music Primary Accent (Crimson / Coral Red)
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

// AMOLED Pitch-Black + Apple Music Dark Liquid Glass
export const darkColors: ThemeColors = {
  background: '#000000',
  surface: 'rgba(28, 28, 30, 0.74)',
  surfaceElevated: 'rgba(34, 34, 38, 0.78)',
  surfaceHighlight: 'rgba(255, 255, 255, 0.12)',
  card: 'rgba(28, 28, 30, 0.72)',
  cardBorder: 'rgba(255, 255, 255, 0.16)',

  primary: '#FF375F',
  primaryDark: '#D70015',
  primaryLight: '#FF6482',
  primaryGlow: 'rgba(255, 55, 95, 0.24)',

  secondary: '#FF6482',
  secondaryDark: '#FA243C',
  secondaryLight: '#FF9BB0',
  secondaryGlow: 'rgba(255, 100, 130, 0.22)',

  accentPink: '#FF2D55',
  accentEmerald: '#30D158',
  accentAmber: '#FFD60A',
  accentRose: '#FF375F',

  textPrimary: '#FFFFFF',
  textSecondary: '#AEAEB2',
  textMuted: '#8E8E93',
  textDisabled: '#48484A',

  border: 'rgba(255, 255, 255, 0.14)',
  borderLight: 'rgba(255, 255, 255, 0.26)',
  divider: 'rgba(255, 255, 255, 0.09)',
  overlay: 'rgba(0, 0, 0, 0.76)',
  glassBackground: 'rgba(28, 28, 32, 0.74)',
  glassStrong: 'rgba(36, 36, 40, 0.88)',
  glassBorder: 'rgba(255, 255, 255, 0.18)',
  glassSpecular: 'rgba(255, 255, 255, 0.30)',
  orbPrimary: 'rgba(255, 55, 95, 0.20)',
  orbSecondary: 'rgba(255, 100, 130, 0.14)',
  waterRipple: 'rgba(255, 100, 130, 0.38)',
  shadowColor: '#000000',

  playerProgressTrack: 'rgba(255, 255, 255, 0.20)',
  playerProgressActive: '#FF375F',
  activeTabIcon: '#FF375F',
  inactiveTabIcon: '#8E8E93',
};

// Milk White + Apple Music Light Liquid Glass
export const lightColors: ThemeColors = {
  background: '#F9F9FB',
  surface: 'rgba(255, 255, 255, 0.82)',
  surfaceElevated: 'rgba(255, 255, 255, 0.88)',
  surfaceHighlight: 'rgba(0, 0, 0, 0.05)',
  card: 'rgba(255, 255, 255, 0.84)',
  cardBorder: 'rgba(255, 255, 255, 0.96)',

  primary: '#FA243C',
  primaryDark: '#D70015',
  primaryLight: '#FF4F64',
  primaryGlow: 'rgba(250, 36, 60, 0.14)',

  secondary: '#FF4F64',
  secondaryDark: '#FA243C',
  secondaryLight: '#FF8596',
  secondaryGlow: 'rgba(250, 36, 60, 0.12)',

  accentPink: '#FA243C',
  accentEmerald: '#34C759',
  accentAmber: '#FF9F0A',
  accentRose: '#FA243C',

  textPrimary: '#000000',
  textSecondary: '#3C3C43',
  textMuted: '#8E8E93',
  textDisabled: '#AEAEB2',

  border: 'rgba(60, 60, 67, 0.12)',
  borderLight: 'rgba(255, 255, 255, 0.98)',
  divider: 'rgba(60, 60, 67, 0.10)',
  overlay: 'rgba(0, 0, 0, 0.32)',
  glassBackground: 'rgba(255, 255, 255, 0.84)',
  glassStrong: 'rgba(255, 255, 255, 0.94)',
  glassBorder: 'rgba(255, 255, 255, 0.98)',
  glassSpecular: 'rgba(60, 60, 67, 0.16)',
  orbPrimary: 'rgba(250, 36, 60, 0.10)',
  orbSecondary: 'rgba(255, 100, 130, 0.10)',
  waterRipple: 'rgba(250, 36, 60, 0.22)',
  shadowColor: '#8E8E93',

  playerProgressTrack: 'rgba(60, 60, 67, 0.14)',
  playerProgressActive: '#FA243C',
  activeTabIcon: '#FA243C',
  inactiveTabIcon: '#8E8E93',
};

export const colors = darkColors;
