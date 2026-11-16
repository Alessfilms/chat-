import type { TextStyle } from 'react-native';

export const fonts = {
  regular: 'Fredoka_400Regular',
  medium: 'Fredoka_500Medium',
  semibold: 'Fredoka_600SemiBold',
  bold: 'Fredoka_700Bold',
} as const;

export type TextVariant =
  | 'display'
  | 'h1'
  | 'h2'
  | 'title'
  | 'body'
  | 'bodyBold'
  | 'button'
  | 'caption'
  | 'overline'
  | 'tag';

/** Tamanhos base para um iPhone de 390pt; são escalados por `useLayout().font`. */
export const typeScale: Record<TextVariant, TextStyle> = {
  display: { fontFamily: fonts.bold, fontSize: 44, lineHeight: 48, letterSpacing: -0.5 },
  h1: { fontFamily: fonts.bold, fontSize: 32, lineHeight: 38, letterSpacing: -0.3 },
  h2: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 30 },
  title: { fontFamily: fonts.semibold, fontSize: 20, lineHeight: 26 },
  body: { fontFamily: fonts.medium, fontSize: 17, lineHeight: 24 },
  bodyBold: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 24 },
  button: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 24, letterSpacing: 0.2 },
  caption: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 19 },
  overline: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 18, letterSpacing: 2.4 },
  tag: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 20, letterSpacing: 1.6 },
};
