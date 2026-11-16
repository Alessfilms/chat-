import { ACHIEVEMENTS, type AchievementDef } from '../../data/achievements';

export interface AchievementMetrics {
  lessons: number;
  streak: number;
  words: number;
  perfect: number;
  xp: number;
  pronunciations: number;
  chapters: number;
  live: number;
}

export function achievementProgress(def: AchievementDef, metrics: AchievementMetrics): number {
  return Math.min(1, metrics[def.metric] / def.goal);
}

export function newlyUnlocked(metrics: AchievementMetrics, unlocked: Record<string, string>): string[] {
  return ACHIEVEMENTS.filter((a) => !unlocked[a.id] && metrics[a.metric] >= a.goal).map((a) => a.id);
}
