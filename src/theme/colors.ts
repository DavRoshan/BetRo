import { palette } from './tokens';

export interface ThemeColors {
  // Core Spec Tokens
  background: string;
  backgroundElevated: string;
  secondaryBackground: string;
  surface: string;
  surfaceElevated: string;
  surfaceHighlight: string;
  card: string;
  cardBorder: string;
  solidSurface: string;

  // Glass Tokens
  glassFill: string;
  glassFillStrong: string;
  glassDock: string;
  glassBorderLight: string;
  glassBorderDim: string;
  glassBackground: string;
  glassStrong: string;
  glassBorder: string;
  glassBorderTop: string;
  glassBorderBottom: string;
  glassSpecular: string;

  // Accents
  accent: string;
  accentGlow: string;
  accentSoft: string;
  primary: string;
  primaryDark: string;
  primaryLight: string;
  primaryGlow: string;
  secondary: string;
  secondaryDark: string;
  secondaryLight: string;
  secondaryGlow: string;

  // Semantic Accents
  accentPink: string;
  accentEmerald: string;
  accentAmber: string;
  accentRose: string;
  accentIndigo: string;
  accentTeal: string;
  accentPurple: string;

  // Text Hierarchy
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  textMuted: string;
  textDisabled: string;

  // Scrims & Overlays
  border: string;
  borderLight: string;
  divider: string;
  overlay: string;
  scrimLight: string;
  scrimMedium: string;
  scrimDark: string;
  orbPrimary: string;
  orbSecondary: string;
  waterRipple: string;
  shadowColor: string;

  // Playback & Navigation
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

  glassFill: palette.glassFill,
  glassFillStrong: palette.glassFillStrong,
  glassDock: palette.glassDock,
  glassBorderLight: palette.glassBorderLight,
  glassBorderDim: palette.glassBorderDim,
  glassBackground: palette.glassFill,
  glassStrong: palette.glassFillStrong,
  glassBorder: palette.glassBorderLight,
  glassBorderTop: palette.glassBorderLight,
  glassBorderBottom: palette.glassBorderDim,
  glassSpecular: palette.glassBorderLight,

  accent: palette.accent,
  accentGlow: palette.accentGlow,
  accentSoft: palette.accentSoft,
  primary: palette.accent,
  primaryDark: palette.accent,
  primaryLight: palette.coral,
  primaryGlow: palette.accentGlow,
  secondary: palette.accent,
  secondaryDark: palette.accent,
  secondaryLight: palette.coral,
  secondaryGlow: palette.accentSoft,

  accentPink: palette.accent,
  accentEmerald: palette.emerald,
  accentAmber: palette.amber,
  accentRose: palette.coral,
  accentIndigo: palette.indigo,
  accentTeal: palette.teal,
  accentPurple: palette.purple,

  textPrimary: palette.textPrimary,
  textSecondary: palette.textSecondary,
  textTertiary: palette.textTertiary,
  textMuted: palette.textSecondary,
  textDisabled: palette.textTertiary,

  border: palette.glassBorderLight,
  borderLight: palette.glassBorderLight,
  divider: palette.glassBorderDim,
  overlay: palette.overlay,
  scrimLight: palette.scrimLight,
  scrimMedium: palette.scrimMedium,
  scrimDark: palette.scrimDark,
  orbPrimary: palette.accentSoft,
  orbSecondary: 'rgba(94,92,230,0.16)',
  waterRipple: palette.whiteSoft,
  shadowColor: palette.shadow,

  playerProgressTrack: palette.glassFillStrong,
  playerProgressActive: palette.accent,
  activeTabIcon: palette.accent,
  inactiveTabIcon: palette.textSecondary,
};

export const lightColors: ThemeColors = darkColors;
export const colors = darkColors;
