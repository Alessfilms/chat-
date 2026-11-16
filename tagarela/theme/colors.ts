/**
 * Paleta do Tagarela — dark mode inspirado nas referências.
 * Cada cor de ação tem um par "face" + "base" usado pelos botões 3D.
 */
export const colors = {
  bg: '#14191E',
  bg2: '#1A2026',
  surface: '#20272E',
  surfaceHigh: '#2A333B',
  border: '#252D35',
  borderStrong: '#323B44',
  tileBase: '#0E1216',

  text: '#FFFFFF',
  textMuted: '#92969C',
  textFaint: '#5D646C',

  green: '#9BD13B',
  greenDark: '#5F8A1D',
  greenSoft: '#26331A',
  blue: '#58C3F4',
  blueDark: '#2B7EA6',
  blueSoft: '#173041',
  orange: '#FFA32B',
  orangeDark: '#C26F06',
  orangeSoft: '#3A2A14',
  navy: '#347DF0',
  navyDark: '#1F4FA3',
  yellow: '#FFC400',
  yellowDark: '#B98A00',
  red: '#FF6B6B',
  redDark: '#B83B3B',
  redSoft: '#3A1F22',
  pink: '#F58AB0',
  purple: '#A98BF5',

  disabledFace: '#252D35',
  disabledText: '#4F575F',
  overlay: 'rgba(8, 11, 14, 0.72)',
} as const;

export type ColorName = keyof typeof colors;

export type Tone = 'green' | 'blue' | 'orange' | 'navy' | 'yellow' | 'red';

export const tones: Record<Tone, { face: string; base: string; soft: string; text: string }> = {
  green: { face: colors.green, base: colors.greenDark, soft: colors.greenSoft, text: '#FFFFFF' },
  blue: { face: colors.blue, base: colors.blueDark, soft: colors.blueSoft, text: '#FFFFFF' },
  orange: { face: colors.orange, base: colors.orangeDark, soft: colors.orangeSoft, text: '#FFFFFF' },
  navy: { face: colors.navy, base: colors.navyDark, soft: '#16243D', text: '#FFFFFF' },
  yellow: { face: colors.yellow, base: colors.yellowDark, soft: '#3A3010', text: '#2B2200' },
  red: { face: colors.red, base: colors.redDark, soft: colors.redSoft, text: '#FFFFFF' },
};
