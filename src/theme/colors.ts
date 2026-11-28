export interface ThemeColors {
  // Brand & Canvas
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceHighlight: string;
  card: string;
  cardBorder: string;

  // Primary Accent (Apple-inspired Rose/Violet + Deep Sage)
  primary: string;
  primaryDark: string;
  primaryLight: string;
  primaryGlow: string;

  // Secondary Accent (Water Mist Cyan / Teal)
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

// AMOLED Pitch-Black + Serene Mist Glassmorphism
export const darkColors: ThemeColors = {
  background: '#000000',
  surface: 'rgba(16, 20, 22, 0.74)',
  surfaceElevated: 'rgba(24, 30, 34, 0.76)',
  surfaceHighlight: 'rgba(255, 255, 255, 0.12)',
  card: 'rgba(20, 26, 28, 0.68)',
  cardBorder: 'rgba(255, 255, 255, 0.16)',

  primary: '#2DD4BF',
  primaryDark: '#0D9488',
  primaryLight: '#5EEAD4',
  primaryGlow: 'rgba(45, 212, 191, 0.26)',

  secondary: '#38BDF8',
  secondaryDark: '#0284C7',
  secondaryLight: '#7DD3FC',
  secondaryGlow: 'rgba(56, 189, 248, 0.26)',

  accentPink: '#FB7185',
  accentEmerald: '#34D399',
  accentAmber: '#FBBF24',
  accentRose: '#FA2D48',

  textPrimary: '#FFFFFF',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  textDisabled: '#475569',

  border: 'rgba(255, 255, 255, 0.15)',
  borderLight: 'rgba(255, 255, 255, 0.25)',
  divider: 'rgba(255, 255, 255, 0.08)',
  overlay: 'rgba(0, 0, 0, 0.80)',
  glassBackground: 'rgba(22, 26, 30, 0.74)',
  glassStrong: 'rgba(28, 34, 38, 0.90)',
  glassBorder: 'rgba(255, 255, 255, 0.18)',
  glassSpecular: 'rgba(255, 255, 255, 0.30)',
  orbPrimary: 'rgba(45, 212, 191, 0.18)',
  orbSecondary: 'rgba(56, 189, 248, 0.16)',
  waterRipple: 'rgba(94, 234, 212, 0.42)',
  shadowColor: '#000000',

  playerProgressTrack: 'rgba(255, 255, 255, 0.20)',
  playerProgressActive: '#FFFFFF',
  activeTabIcon: '#5EEAD4',
  inactiveTabIcon: '#64748B',
};

// Milk White + Organic Mist iOS Glassmorphism
export const lightColors: ThemeColors = {
  background: '#F6F5F1',
  surface: 'rgba(255, 255, 255, 0.80)',
  surfaceElevated: 'rgba(255, 255, 255, 0.88)',
  surfaceHighlight: 'rgba(15, 23, 42, 0.06)',
  card: 'rgba(255, 255, 255, 0.82)',
  cardBorder: 'rgba(255, 255, 255, 0.96)',

  primary: '#1F5A52',
  primaryDark: '#16423C',
  primaryLight: '#2E7D72',
  primaryGlow: 'rgba(31, 90, 82, 0.16)',

  secondary: '#0EA5E9',
  secondaryDark: '#0284C7',
  secondaryLight: '#38BDF8',
  secondaryGlow: 'rgba(14, 165, 233, 0.20)',

  accentPink: '#FB7185',
  accentEmerald: '#10B981',
  accentAmber: '#F59E0B',
  accentRose: '#FA2D48',

  textPrimary: '#111827',
  textSecondary: '#374151',
  textMuted: '#6B7280',
  textDisabled: '#9CA3AF',

  border: 'rgba(148, 163, 184, 0.22)',
  borderLight: 'rgba(255, 255, 255, 0.96)',
  divider: 'rgba(148, 163, 184, 0.18)',
  overlay: 'rgba(15, 23, 42, 0.38)',
  glassBackground: 'rgba(255, 255, 255, 0.84)',
  glassStrong: 'rgba(255, 255, 255, 0.94)',
  glassBorder: 'rgba(255, 255, 255, 0.96)',
  glassSpecular: 'rgba(17, 24, 39, 0.10)',
  orbPrimary: 'rgba(45, 212, 191, 0.15)',
  orbSecondary: 'rgba(14, 165, 233, 0.14)',
  waterRipple: 'rgba(14, 165, 233, 0.28)',
  shadowColor: '#64748B',

  playerProgressTrack: 'rgba(17, 24, 39, 0.12)',
  playerProgressActive: '#1F5A52',
  activeTabIcon: '#1F5A52',
  inactiveTabIcon: '#6B7280',
};

export const colors = darkColors;
