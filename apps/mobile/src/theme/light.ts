import { tokens } from './tokens';

export const lightTheme = {
  ...tokens,
  colors: {
    background: '#F8FAFC',
    surface: '#FFFFFF',
    surfaceElevated: '#F1F5F9',
    text: '#0F172A',
    textMuted: '#475569',
    border: '#CBD5E1',
    primary: '#2563EB',
    primaryText: '#FFFFFF',
    danger: '#DC2626',
    dangerText: '#FFFFFF',
    success: '#16A34A',
    warning: '#D97706',
  },
} as const;
