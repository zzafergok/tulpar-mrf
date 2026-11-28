export const tokens = {
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
  },
  radius: {
    sm: 6,
    md: 12,
    lg: 16,
    full: 9999,
  },
  typography: {
    title: { fontSize: 24, lineHeight: 32, fontWeight: '700' as const },
    heading: { fontSize: 18, lineHeight: 26, fontWeight: '600' as const },
    body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
    caption: { fontSize: 13, lineHeight: 18, fontWeight: '500' as const },
  },
  minTouchTarget: 44,
} as const;
