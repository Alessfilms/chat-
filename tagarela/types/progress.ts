export interface LessonRecord {
  completedAt: string;
  bestAccuracy: number;
  stars: 1 | 2 | 3;
  timesCompleted: number;
}

export interface WordRecord {
  learnedAt: string;
  lastReviewedAt: string;
  /** 0–5: força da memória, usada pela revisão espaçada. */
  strength: number;
  correct: number;
  wrong: number;
}

export interface StreakState {
  current: number;
  best: number;
  /** Data local AAAA-MM-DD da última atividade. */
  lastActiveDate: string | null;
}

export interface LessonOutcome {
  lessonId: string;
  kind: 'lesson' | 'review' | 'live';
  correctFirstTry: number;
  total: number;
  mistakes: number;
  durationMs: number;
  pronunciationsPassed: number;
  /** Itens praticados e se foram acertados. */
  itemResults: { wordId: string; correct: boolean }[];
}

export interface CompletionSummary {
  xpEarned: number;
  accuracy: number;
  stars: 1 | 2 | 3;
  streak: number;
  streakIncreased: boolean;
  newAchievements: string[];
  chapterCompleted: string | null;
  dailyGoalReached: boolean;
}
