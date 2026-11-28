export interface ThemeColors {
  // Brand & Canvas
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceHighlight: string;
  card: string;
  cardBorder: string;

  // Primary Accent (Purple)
  primary: string;
  primaryDark: string;
  primaryLight: string;
  primaryGlow: string;

  // Secondary Accent (Electric Blue / Water Cyan)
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

// AMOLED Pitch-Black + iPhone Dark Glassmorphism
export const darkColors: ThemeColors = {
  background: '#000000',
  surface: 'rgba(18, 18, 24, 0.72)',
  surfaceElevated: 'rgba(26, 26, 36, 0.72)',
  surfaceHighlight: 'rgba(255, 255, 255, 0.11)',
  card: 'rgba(22, 22, 32, 0.66)',
  cardBorder: 'rgba(255, 255, 255, 0.16)',

  primary: '#8B5CF6',
  primaryDark: '#7C3AED',
  primaryLight: '#A78BFA',
  primaryGlow: 'rgba(139, 92, 246, 0.30)',

  secondary: '#38BDF8',
  secondaryDark: '#0284C7',
  secondaryLight: '#7DD3FC',
  secondaryGlow: 'rgba(56, 189, 248, 0.30)',

  accentPink: '#EC4899',
  accentEmerald: '#10B981',
  accentAmber: '#F59E0B',
  accentRose: '#F43F5E',

  textPrimary: '#FFFFFF',
  textSecondary: '#CBD5E1',
  textMuted: '#8B9BB4',
  textDisabled: '#475569',

  border: 'rgba(255, 255, 255, 0.15)',
  borderLight: 'rgba(255, 255, 255, 0.24)',
  divider: 'rgba(255, 255, 255, 0.08)',
  overlay: 'rgba(0, 0, 0, 0.78)',
  glassBackground: 'rgba(20, 20, 28, 0.72)',
  glassStrong: 'rgba(28, 28, 40, 0.86)',
  glassBorder: 'rgba(255, 255, 255, 0.18)',
  glassSpecular: 'rgba(255, 255, 255, 0.28)',
  orbPrimary: 'rgba(139, 92, 246, 0.22)',
  orbSecondary: 'rgba(56, 189, 248, 0.18)',
  waterRipple: 'rgba(125, 211, 252, 0.42)',
  shadowColor: '#000000',

  playerProgressTrack: 'rgba(255, 255, 255, 0.18)',
  playerProgressActive: '#38BDF8',
  activeTabIcon: '#A78BFA',
  inactiveTabIcon: '#64748B',
};

// Milk White + iPhone Light Glassmorphism
export const lightColors: ThemeColors = {
  background: '#F5F7FC',
  surface: 'rgba(255, 255, 255, 0.76)',
  surfaceElevated: 'rgba(255, 255, 255, 0.84)',
  surfaceHighlight: 'rgba(15, 23, 42, 0.06)',
  card: 'rgba(255, 255, 255, 0.78)',
  cardBorder: 'rgba(255, 255, 255, 0.95)',

  primary: '#7C3AED',
  primaryDark: '#6D28D9',
  primaryLight: '#8B5CF6',
  primaryGlow: 'rgba(124, 58, 237, 0.20)',

  secondary: '#0EA5E9',
  secondaryDark: '#0284C7',
  secondaryLight: '#38BDF8',
  secondaryGlow: 'rgba(14, 165, 233, 0.22)',

  accentPink: '#EC4899',
  accentEmerald: '#10B981',
  accentAmber: '#F59E0B',
  accentRose: '#F43F5E',

  textPrimary: '#0F172A',
  textSecondary: '#334155',
  textMuted: '#64748B',
  textDisabled: '#94A3B8',

  border: 'rgba(148, 163, 184, 0.22)',
  borderLight: 'rgba(255, 255, 255, 0.96)',
  divider: 'rgba(148, 163, 184, 0.16)',
  overlay: 'rgba(15, 23, 42, 0.35)',
  glassBackground: 'rgba(255, 255, 255, 0.80)',
  glassStrong: 'rgba(255, 255, 255, 0.92)',
  glassBorder: 'rgba(255, 255, 255, 0.96)',
  glassSpecular: 'rgba(15, 23, 42, 0.08)',
  orbPrimary: 'rgba(139, 92, 246, 0.14)',
  orbSecondary: 'rgba(14, 165, 233, 0.14)',
  waterRipple: 'rgba(14, 165, 233, 0.28)',
  shadowColor: '#64748B',

  playerProgressTrack: 'rgba(15, 23, 42, 0.12)',
  playerProgressActive: '#0EA5E9',
  activeTabIcon: '#7C3AED',
  inactiveTabIcon: '#64748B',
};

export const colors = darkColors;
