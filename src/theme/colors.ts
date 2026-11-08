export const colors = {
  // Brand Palette
  background: '#0A0A0F',
  surface: '#12121A',
  surfaceElevated: '#171720',
  surfaceHighlight: '#22222E',
  card: '#161622',
  cardBorder: 'rgba(255, 255, 255, 0.07)',

  // Primary Accent (Purple)
  primary: '#8B5CF6',
  primaryDark: '#7C3AED',
  primaryLight: '#A78BFA',
  primaryGlow: 'rgba(139, 92, 246, 0.25)',

  // Secondary Accent (Electric Blue)
  secondary: '#38BDF8',
  secondaryDark: '#0284C7',
  secondaryLight: '#7DD3FC',
  secondaryGlow: 'rgba(56, 189, 248, 0.25)',

  // Complementary Accents
  accentPink: '#EC4899',
  accentEmerald: '#10B981',
  accentAmber: '#F59E0B',
  accentRose: '#F43F5E',

  // Text Hierarchy
  textPrimary: '#FFFFFF',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  textDisabled: '#475569',

  // System & Borders
  border: 'rgba(255, 255, 255, 0.08)',
  borderLight: 'rgba(255, 255, 255, 0.15)',
  divider: 'rgba(255, 255, 255, 0.05)',
  overlay: 'rgba(10, 10, 15, 0.85)',
  glassBackground: 'rgba(23, 23, 32, 0.75)',

  // Playback & Status
  playerProgressTrack: 'rgba(255, 255, 255, 0.15)',
  playerProgressActive: '#38BDF8',
  activeTabIcon: '#8B5CF6',
  inactiveTabIcon: '#64748B',
} as const;

export type ThemeColors = typeof colors;

