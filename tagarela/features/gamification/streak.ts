import type { StreakState } from '../../types/progress';
import { daysBetween } from '../dates';

/** Registra atividade em `today`. Retorna o novo estado e se a sequência aumentou. */
export function registerActivity(streak: StreakState, today: string): { streak: StreakState; increased: boolean } {
  if (streak.lastActiveDate === today) return { streak, increased: false };
  const gap = streak.lastActiveDate ? daysBetween(streak.lastActiveDate, today) : Infinity;
  const current = gap === 1 ? streak.current + 1 : 1;
  return {
    streak: { current, best: Math.max(streak.best, current), lastActiveDate: today },
    increased: true,
  };
}

/** Sequência exibida hoje: zera se o usuário pulou um dia. */
export function visibleStreak(streak: StreakState, today: string): { count: number; activeToday: boolean } {
  if (!streak.lastActiveDate) return { count: 0, activeToday: false };
  const gap = daysBetween(streak.lastActiveDate, today);
  if (gap === 0) return { count: streak.current, activeToday: true };
  if (gap === 1) return { count: streak.current, activeToday: false };
  return { count: 0, activeToday: false };
}
