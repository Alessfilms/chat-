import type { LessonOutcome } from '../../types/progress';

export function accuracyOf(outcome: Pick<LessonOutcome, 'correctFirstTry' | 'total'>): number {
  return outcome.total === 0 ? 1 : outcome.correctFirstTry / outcome.total;
}

export function starsFor(accuracy: number): 1 | 2 | 3 {
  if (accuracy >= 0.95) return 3;
  if (accuracy >= 0.75) return 2;
  return 1;
}

/** XP: base por tipo + 1 por acerto de primeira + bônus de perfeição. */
export function xpFor(outcome: LessonOutcome, alreadyCompleted: boolean): number {
  const perfect = outcome.mistakes === 0 && outcome.total > 0;
  switch (outcome.kind) {
    case 'lesson':
      return (alreadyCompleted ? 5 : 10) + outcome.correctFirstTry + (perfect ? 5 : 0);
    case 'review':
      return 5 + outcome.correctFirstTry;
    case 'live':
      return 15 + outcome.correctFirstTry * 2;
  }
}

export interface Level {
  level: number;
  current: number;
  needed: number;
}

/** Níveis com custo crescente: 50, 75, 100, 125... */
export function levelFromXp(xp: number): Level {
  let level = 1;
  let remaining = xp;
  let needed = 50;
  while (remaining >= needed) {
    remaining -= needed;
    level++;
    needed += 25;
  }
  return { level, current: remaining, needed };
}
