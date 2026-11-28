export interface ThemeColors {
  // Brand & Canvas
  background: string;
  secondaryBackground: string;
  surface: string;
  surfaceElevated: string;
  surfaceHighlight: string;
  card: string;
  cardBorder: string;
  solidSurface: string;

  // Apple Music Primary Accent (#FA2D48 to #FF375F)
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

  // Glassmorphism & Specular Borders
  border: string;
  borderLight: string;
  divider: string;
  overlay: string;
  glassBackground: string;
  glassStrong: string;
  glassBorder: string;
  glassBorderTop: string;
  glassBorderBottom: string;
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

// Dark Liquid Glass (#000000 / #0A0A0C + #FF375F)
export const darkColors: ThemeColors = {
  background: '#000000',
  secondaryBackground: '#0A0A0C',
  surface: 'rgba(255, 255, 255, 0.08)',
  surfaceElevated: 'rgba(255, 255, 255, 0.11)',
  surfaceHighlight: 'rgba(255, 255, 255, 0.14)',
  card: 'rgba(255, 255, 255, 0.08)',
  cardBorder: 'rgba(255, 255, 255, 0.16)',
  solidSurface: '#141418',

  primary: '#FF375F',
  primaryDark: '#FA2D48',
  primaryLight: '#FF6482',
  primaryGlow: 'rgba(255, 55, 95, 0.24)',

  secondary: '#FA2D48',
  secondaryDark: '#D7002D',
  secondaryLight: '#FF859D',
  secondaryGlow: 'rgba(250, 45, 72, 0.20)',

  accentPink: '#FA2D48',
  accentEmerald: '#30D158',
  accentAmber: '#FFD60A',
  accentRose: '#FF375F',

  textPrimary: '#FFFFFF',
  textSecondary: '#A1A1AA',
  textMuted: '#8E8E93',
  textDisabled: '#48484A',

  border: 'rgba(255, 255, 255, 0.14)',
  borderLight: 'rgba(255, 255, 255, 0.28)',
  divider: 'rgba(255, 255, 255, 0.09)',
  overlay: 'rgba(0, 0, 0, 0.78)',
  glassBackground: 'rgba(255, 255, 255, 0.08)',
  glassStrong: 'rgba(18, 18, 22, 0.88)',
  glassBorder: 'rgba(255, 255, 255, 0.15)',
  glassBorderTop: 'rgba(255, 255, 255, 0.30)',
  glassBorderBottom: 'rgba(255, 255, 255, 0.06)',
  glassSpecular: 'rgba(255, 255, 255, 0.30)',
  orbPrimary: 'rgba(250, 45, 72, 0.20)',
  orbSecondary: 'rgba(139, 92, 246, 0.14)',
  waterRipple: 'rgba(255, 100, 130, 0.36)',
  shadowColor: '#000000',

  playerProgressTrack: 'rgba(255, 255, 255, 0.20)',
  playerProgressActive: '#FF375F',
  activeTabIcon: '#FF375F',
  inactiveTabIcon: '#8E8E93',
};

// Light Liquid Glass (#F2F2F7 + Milk White + #FA2D48)
export const lightColors: ThemeColors = {
  background: '#F2F2F7',
  secondaryBackground: '#FFFFFF',
  surface: 'rgba(255, 255, 255, 0.78)',
  surfaceElevated: 'rgba(255, 255, 255, 0.86)',
  surfaceHighlight: 'rgba(0, 0, 0, 0.05)',
  card: 'rgba(255, 255, 255, 0.80)',
  cardBorder: 'rgba(255, 255, 255, 0.96)',
  solidSurface: '#FFFFFF',

  primary: '#FA2D48',
  primaryDark: '#D7002D',
  primaryLight: '#FF4F70',
  primaryGlow: 'rgba(250, 45, 72, 0.15)',

  secondary: '#FF375F',
  secondaryDark: '#FA2D48',
  secondaryLight: '#FF859D',
  secondaryGlow: 'rgba(255, 55, 95, 0.14)',

  accentPink: '#FA2D48',
  accentEmerald: '#34C759',
  accentAmber: '#FF9F0A',
  accentRose: '#FA2D48',

  textPrimary: '#000000',
  textSecondary: '#3C3C43',
  textMuted: '#8E8E93',
  textDisabled: '#AEAEB2',

  border: 'rgba(60, 60, 67, 0.12)',
  borderLight: 'rgba(255, 255, 255, 0.98)',
  divider: 'rgba(60, 60, 67, 0.10)',
  overlay: 'rgba(0, 0, 0, 0.34)',
  glassBackground: 'rgba(255, 255, 255, 0.80)',
  glassStrong: 'rgba(255, 255, 255, 0.94)',
  glassBorder: 'rgba(255, 255, 255, 0.96)',
  glassBorderTop: 'rgba(255, 255, 255, 1)',
  glassBorderBottom: 'rgba(60, 60, 67, 0.10)',
  glassSpecular: 'rgba(60, 60, 67, 0.18)',
  orbPrimary: 'rgba(250, 45, 72, 0.10)',
  orbSecondary: 'rgba(139, 92, 246, 0.08)',
  waterRipple: 'rgba(250, 45, 72, 0.22)',
  shadowColor: '#8E8E93',

  playerProgressTrack: 'rgba(60, 60, 67, 0.14)',
  playerProgressActive: '#FA2D48',
  activeTabIcon: '#FA2D48',
  inactiveTabIcon: '#8E8E93',
};

export const colors = darkColors;
