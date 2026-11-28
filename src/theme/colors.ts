import { palette } from './tokens';

export interface ThemeColors {
  background: string;
  backgroundElevated: string;
  secondaryBackground: string;
  surface: string;
  surfaceElevated: string;
  surfaceHighlight: string;
  card: string;
  cardBorder: string;
  solidSurface: string;

  accent: string;
  primary: string;
  primaryDark: string;
  primaryLight: string;
  primaryGlow: string;

  secondary: string;
  secondaryDark: string;
  secondaryLight: string;
  secondaryGlow: string;

  accentPink: string;
  accentEmerald: string;
  accentAmber: string;
  accentRose: string;
  accentIndigo: string;
  accentCyan: string;
  accentPurple: string;
  accentOrange: string;
  accentTeal: string;

  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  textMuted: string;
  textDisabled: string;

  border: string;
  borderLight: string;
  divider: string;
  overlay: string;
  scrimTop: string;
  scrimMid: string;
  scrimBottom: string;
  glassFill: string;
  glassFillStrong: string;
  glassBackground: string;
  glassStrong: string;
  glassBorder: string;
  glassBorderLight: string;
  glassBorderDim: string;
  glassBorderTop: string;
  glassBorderBottom: string;
  glassSpecular: string;
  orbPrimary: string;
  orbSecondary: string;
  waterRipple: string;
  shadowColor: string;

  playerProgressTrack: string;
  playerProgressActive: string;
  activeTabIcon: string;
  inactiveTabIcon: string;
}

export const darkColors: ThemeColors = {
  background: palette.background,
  backgroundElevated: palette.backgroundElevated,
  secondaryBackground: palette.backgroundElevated,
  surface: palette.glassFill,
  surfaceElevated: palette.glassFillStrong,
  surfaceHighlight: palette.glassFillStrong,
  card: palette.glassFill,
  cardBorder: palette.glassBorderLight,
  solidSurface: palette.backgroundElevated,

  accent: palette.accent,
  primary: palette.accent,
  primaryDark: palette.accentDark,
  primaryLight: palette.accentLight,
  primaryGlow: palette.accentGlow,

  secondary: palette.accent,
  secondaryDark: palette.accentDark,
  secondaryLight: palette.accentLight,
  secondaryGlow: palette.accentGlow,

  accentPink: palette.pink,
  accentEmerald: palette.emerald,
  accentAmber: palette.amber,
  accentRose: palette.accent,
  accentIndigo: palette.indigo,
  accentCyan: palette.cyan,
  accentPurple: palette.purple,
  accentOrange: palette.orange,
  accentTeal: palette.teal,

  textPrimary: palette.textPrimary,
  textSecondary: palette.textSecondary,
  textTertiary: palette.textTertiary,
  textMuted: palette.textTertiary,
  textDisabled: palette.textTertiary,

  border: palette.glassBorderDim,
  borderLight: palette.glassBorderLight,
  divider: palette.glassBorderDim,
  overlay: palette.overlay,
  scrimTop: palette.scrimTop,
  scrimMid: palette.scrimMid,
  scrimBottom: palette.scrimBottom,
  glassFill: palette.glassFill,
  glassFillStrong: palette.glassFillStrong,
  glassBackground: palette.glassFill,
  glassStrong: palette.glassFillStrong,
  glassBorder: palette.glassBorderLight,
  glassBorderLight: palette.glassBorderLight,
  glassBorderDim: palette.glassBorderDim,
  glassBorderTop: palette.glassBorderLight,
  glassBorderBottom: palette.glassBorderDim,
  glassSpecular: palette.glassBorderLight,
  orbPrimary: palette.accentGlow,
  orbSecondary: 'rgba(94, 92, 230, 0.16)',
  waterRipple: palette.ripple,
  shadowColor: '#000000',

  playerProgressTrack: 'rgba(255, 255, 255, 0.18)',
  playerProgressActive: palette.accent,
  activeTabIcon: palette.accent,
  inactiveTabIcon: palette.textSecondary,
};

// Dark-only strict spec alias (kept as lightColors export for store compatibility)
export const lightColors: ThemeColors = darkColors;

export const colors = darkColors;
