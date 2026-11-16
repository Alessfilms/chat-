export const space = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 10,
  md: 16,
  lg: 20,
  xl: 26,
  pill: 999,
} as const;

/** Profundidade (px) da "camada inferior" dos botões 3D. */
export const depth = {
  sm: 3,
  md: 5,
  lg: 6,
} as const;

export const motion = {
  spring: { damping: 14, stiffness: 180, mass: 0.9 },
  springSoft: { damping: 18, stiffness: 120, mass: 1 },
  springBouncy: { damping: 9, stiffness: 160, mass: 0.8 },
  fast: 120,
  base: 240,
  slow: 420,
} as const;
