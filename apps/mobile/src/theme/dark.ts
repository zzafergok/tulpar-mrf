import { tokens } from './tokens';

export const darkTheme = {
  ...tokens,
  colors: {
    background: '#0B0F17',
    surface: '#111827',
    surfaceElevated: '#1F2937',
    text: '#F8FAFC',
    textMuted: '#94A3B8',
    border: '#334155',
    primary: '#3B82F6',
    primaryText: '#FFFFFF',
    danger: '#EF4444',
    dangerText: '#FFFFFF',
    success: '#22C55E',
    warning: '#F59E0B',
  },
} as const;
