import type { TextStyle } from 'react-native';

export const typography = {
  hero: { fontSize: 28, fontWeight: '700' },
  display: { fontSize: 22, fontWeight: '700' },
  title: { fontSize: 20, fontWeight: '700' },
  body: { fontSize: 16 },
  bodyStrong: { fontSize: 16, fontWeight: '600' },
  label: { fontSize: 14, fontWeight: '600' },
  caption: { fontSize: 14 },
} as const satisfies Record<string, TextStyle>;
