export const Colors = {
  // Backgrounds
  background: '#0A0A0A',
  backgroundLight: '#1A1A1A',
  backgroundLighter: '#2A2A2A',
  backgroundCard: '#1E1E1E',

  // Gold / Accent
  gold: '#C8A84E',
  goldLight: '#D4AF37',
  goldDark: '#B8860B',
  goldGradientStart: '#D4AF37',
  goldGradientEnd: '#B8860B',

  // Text
  textPrimary: '#FFFFFF',
  textSecondary: '#B0B0B0',
  textMuted: '#666666',

  // Status
  success: '#2ECC71',
  error: '#E74C3C',
  warning: '#F39C12',

  // Disabled / Future
  disabled: 'rgba(255, 255, 255, 0.3)',
  disabledGold: 'rgba(200, 168, 78, 0.3)',

  // Borders & Dividers
  border: '#333333',
  borderLight: '#444444',
  divider: 'rgba(255, 255, 255, 0.1)',

  // Tab Bar
  tabBarBackground: '#0F0F0F',
  tabBarBorder: '#222222',
  tabActive: '#C8A84E',
  tabInactive: '#666666',

  // Overlay
  overlay: 'rgba(0, 0, 0, 0.7)',
  overlayLight: 'rgba(0, 0, 0, 0.5)',
  glassBg: 'rgba(30, 30, 30, 0.6)',

  // Misc
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
} as const;

export type ColorKey = keyof typeof Colors;
