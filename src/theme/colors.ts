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

  accentPink: string;
  accentEmerald: string;
  accentAmber: string;
  accentRose: string;
  accentIndigo: string;
  accentTeal: string;
  accentPurple: string;

  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  textMuted: string;
  textDisabled: string;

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
  waterRippleEdge: string;
  shadowColor: string;

  playerProgressTrack: string;
  playerProgressActive: string;
  dropletFill: string;
  activeTabIcon: string;
  inactiveTabIcon: string;
}

const hexToRgba = (hex: string, alpha: number): string => {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) {
    return `rgba(250,45,85,${alpha})`;
  }
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
    return `rgba(250,45,85,${alpha})`;
  }
  return `rgba(${r},${g},${b},${alpha})`;
};

/**
 * AMOLED Black Dark Theme (#000000 true black canvas, #0A0A0C elevated)
 */
export const darkColors: ThemeColors = {
  background: '#000000',
  backgroundElevated: '#0A0A0C',
  secondaryBackground: '#0A0A0C',
  surface: 'rgba(255,255,255,0.08)',
  surfaceElevated: 'rgba(255,255,255,0.14)',
  surfaceHighlight: 'rgba(255,255,255,0.14)',
  card: 'rgba(255,255,255,0.08)',
  cardBorder: 'rgba(255,255,255,0.22)',
  solidSurface: '#0A0A0C',

  glassFill: 'rgba(255,255,255,0.08)',
  glassFillStrong: 'rgba(255,255,255,0.14)',
  glassDock: 'rgba(14,14,18,0.88)',
  glassBorderLight: 'rgba(255,255,255,0.22)',
  glassBorderDim: 'rgba(255,255,255,0.06)',
  glassBackground: 'rgba(255,255,255,0.08)',
  glassStrong: 'rgba(18,18,22,0.92)',
  glassBorder: 'rgba(255,255,255,0.22)',
  glassBorderTop: 'rgba(255,255,255,0.22)',
  glassBorderBottom: 'rgba(255,255,255,0.06)',
  glassSpecular: 'rgba(255,255,255,0.22)',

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

  textPrimary: '#FFFFFF',
  textSecondary: 'rgba(255,255,255,0.62)',
  textTertiary: 'rgba(255,255,255,0.38)',
  textMuted: 'rgba(255,255,255,0.62)',
  textDisabled: 'rgba(255,255,255,0.38)',

  border: 'rgba(255,255,255,0.16)',
  borderLight: 'rgba(255,255,255,0.22)',
  divider: 'rgba(255,255,255,0.08)',
  overlay: 'rgba(0,0,0,0.72)',
  scrimLight: 'rgba(0,0,0,0.38)',
  scrimMedium: 'rgba(0,0,0,0.62)',
  scrimDark: 'rgba(0,0,0,0.92)',
  orbPrimary: palette.accentSoft,
  orbSecondary: 'rgba(94,92,230,0.14)',
  waterRipple: 'rgba(220,238,255,0.26)',
  waterRippleEdge: 'rgba(255,255,255,0.48)',
  shadowColor: '#000000',

  playerProgressTrack: 'rgba(255,255,255,0.12)',
  playerProgressActive: palette.accent,
  dropletFill: 'rgba(255,255,255,0.34)',
  activeTabIcon: palette.accent,
  inactiveTabIcon: 'rgba(255,255,255,0.62)',
};

/**
 * Milk White Light Theme (#FAF8F3 warm milk white canvas, #FFFFFF elevated)
 */
export const lightColors: ThemeColors = {
  background: '#FAF8F3',
  backgroundElevated: '#FFFFFF',
  secondaryBackground: '#FFFFFF',
  surface: 'rgba(255,255,255,0.65)',
  surfaceElevated: 'rgba(255,255,255,0.85)',
  surfaceHighlight: 'rgba(255,255,255,0.85)',
  card: 'rgba(255,255,255,0.65)',
  cardBorder: 'rgba(255,255,255,0.95)',
  solidSurface: '#FFFFFF',

  glassFill: 'rgba(255,255,255,0.65)',
  glassFillStrong: 'rgba(255,255,255,0.85)',
  glassDock: 'rgba(255,255,255,0.86)',
  glassBorderLight: 'rgba(255,255,255,0.95)',
  glassBorderDim: 'rgba(0,0,0,0.06)',
  glassBackground: 'rgba(255,255,255,0.65)',
  glassStrong: 'rgba(255,255,255,0.92)',
  glassBorder: 'rgba(255,255,255,0.95)',
  glassBorderTop: 'rgba(255,255,255,0.95)',
  glassBorderBottom: 'rgba(0,0,0,0.06)',
  glassSpecular: 'rgba(255,255,255,0.95)',

  accent: palette.accent,
  accentGlow: palette.accentGlow,
  accentSoft: 'rgba(250,45,85,0.14)',
  primary: palette.accent,
  primaryDark: palette.accent,
  primaryLight: palette.coral,
  primaryGlow: 'rgba(250,45,85,0.18)',
  secondary: palette.accent,
  secondaryDark: palette.accent,
  secondaryLight: palette.coral,
  secondaryGlow: 'rgba(250,45,85,0.14)',

  accentPink: palette.accent,
  accentEmerald: '#28CD41',
  accentAmber: '#FF9500',
  accentRose: palette.coral,
  accentIndigo: '#5856D6',
  accentTeal: '#30B0C7',
  accentPurple: '#AF52DE',

  textPrimary: '#1C1C1E',
  textSecondary: 'rgba(60,60,67,0.65)',
  textTertiary: 'rgba(60,60,67,0.42)',
  textMuted: 'rgba(60,60,67,0.65)',
  textDisabled: 'rgba(60,60,67,0.36)',

  border: 'rgba(0,0,0,0.08)',
  borderLight: 'rgba(255,255,255,0.95)',
  divider: 'rgba(0,0,0,0.06)',
  overlay: 'rgba(0,0,0,0.32)',
  scrimLight: 'rgba(250,248,243,0.42)',
  scrimMedium: 'rgba(250,248,243,0.68)',
  scrimDark: 'rgba(250,248,243,0.92)',
  orbPrimary: 'rgba(250,45,85,0.10)',
  orbSecondary: 'rgba(88,86,214,0.08)',
  waterRipple: 'rgba(250,45,85,0.22)',
  waterRippleEdge: 'rgba(250,45,85,0.40)',
  shadowColor: 'rgba(0,0,0,0.12)',

  playerProgressTrack: 'rgba(0,0,0,0.08)',
  playerProgressActive: palette.accent,
  dropletFill: 'rgba(255,255,255,0.62)',
  activeTabIcon: palette.accent,
  inactiveTabIcon: 'rgba(60,60,67,0.65)',
};

export const buildThemeColors = (
  isDark: boolean,
  accentHex: string,
  reduceTransparency: boolean
): ThemeColors => {
  const base = isDark ? darkColors : lightColors;
  const accentSoft = hexToRgba(accentHex, isDark ? 0.16 : 0.14);
  const accentGlow = hexToRgba(accentHex, isDark ? 0.34 : 0.2);

  return {
    ...base,
    accent: accentHex,
    accentSoft,
    accentGlow,
    primary: accentHex,
    primaryDark: accentHex,
    primaryGlow: accentGlow,
    secondary: accentHex,
    secondaryDark: accentHex,
    secondaryGlow: accentSoft,
    playerProgressActive: accentHex,
    activeTabIcon: accentHex,
    waterRipple: isDark ? base.waterRipple : hexToRgba(accentHex, 0.22),
    waterRippleEdge: isDark ? base.waterRippleEdge : hexToRgba(accentHex, 0.42),
    ...(reduceTransparency
      ? {
          glassFill: base.backgroundElevated,
          glassFillStrong: base.backgroundElevated,
          glassDock: base.backgroundElevated,
          glassBackground: base.backgroundElevated,
          glassStrong: base.backgroundElevated,
          surface: base.backgroundElevated,
          card: base.backgroundElevated,
        }
      : {}),
  };
};

export const colors = darkColors;
