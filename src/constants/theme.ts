export const COLORS = {
  // Primary
  primary: '#6C63FF',
  primaryLight: '#8B83FF',
  primaryDark: '#4A42D4',

  // Backgrounds
  background: '#F8F9FE',
  surface: '#FFFFFF',
  card: '#FFFFFF',

  // Text
  text: '#1A1A2E',
  textSecondary: '#6B7280',
  textLight: '#9CA3AF',
  textOnPrimary: '#FFFFFF',

  // Semantic
  income: '#10B981',
  incomeLight: '#D1FAE5',
  expense: '#EF4444',
  expenseLight: '#FEE2E2',

  // UI
  border: '#E5E7EB',
  borderLight: '#F3F4F6',
  shadow: '#000000',
  overlay: 'rgba(0,0,0,0.5)',

  // Status
  warning: '#F59E0B',
  warningLight: '#FEF3C7',
  info: '#3B82F6',
  infoLight: '#DBEAFE',

  // Dark mode
  dark: {
    background: '#0F0F23',
    surface: '#1A1A2E',
    card: '#16213E',
    text: '#E5E7EB',
    textSecondary: '#9CA3AF',
    border: '#374151',
  },
};

export const FONTS = {
  regular: { fontSize: 14, color: COLORS.text },
  medium: { fontSize: 16, fontWeight: '500' as const, color: COLORS.text },
  bold: { fontSize: 16, fontWeight: '700' as const, color: COLORS.text },
  h1: { fontSize: 28, fontWeight: '700' as const, color: COLORS.text },
  h2: { fontSize: 22, fontWeight: '700' as const, color: COLORS.text },
  h3: { fontSize: 18, fontWeight: '600' as const, color: COLORS.text },
  caption: { fontSize: 12, color: COLORS.textSecondary },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const SHADOWS = {
  small: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  medium: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  large: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
};
