import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

import type { LanguageCode } from '@/types/content';
import type { CompletionSummary, LessonOutcome, LessonRecord, StreakState, WordRecord } from '@/types/progress';
import type { Strictness } from '@/features/pronunciation/compare';
import { CHAPTERS, getLesson } from '@/data/chapters';
import { dateKey } from '@/features/dates';
import { accuracyOf, starsFor, xpFor } from '@/features/gamification/xp';
import { registerActivity } from '@/features/gamification/streak';
import { newlyUnlocked, type AchievementMetrics } from '@/features/gamification/achievements';
import { completedChapterCount, isChapterComplete } from '@/features/gamification/progression';
import { updateStrength } from '@/features/review/scheduler';
import { progressRepository, type ProgressSnapshot } from '@/services/sync';

export type MotionPreference = 'system' | 'reduced' | 'full';

export interface Settings {
  soundEffects: boolean;
  haptics: boolean;
  autoPlayAudio: boolean;
  speechRate: 'slow' | 'normal';
  strictness: Strictness;
  motion: MotionPreference;
}

interface PersistedState {
  onboarded: boolean;
  name: string;
  language: LanguageCode;
  dailyGoal: number;
  deviceId: string;
  xp: number;
  xpByDay: Record<string, number>;
  streak: StreakState;
  completedLessons: Record<string, LessonRecord>;
  learnedWords: Record<string, WordRecord>;
  achievements: Record<string, string>;
  stats: { perfectLessons: number; pronunciations: number; liveSessions: number; reviews: number };
  settings: Settings;
  lastSyncedAt: string | null;
}

interface AppState extends PersistedState {
  hydrated: boolean;
  lastResult: { outcome: LessonOutcome; summary: CompletionSummary } | null;
  syncStatus: { state: 'idle' | 'syncing' | 'error'; message?: string };

  completeOnboarding(input: { name: string; language: LanguageCode; dailyGoal: number }): void;
  setName(name: string): void;
  setLanguage(language: LanguageCode): void;
  setDailyGoal(xp: number): void;
  updateSettings(patch: Partial<Settings>): void;
  recordOutcome(outcome: LessonOutcome): CompletionSummary;
  syncNow(): Promise<void>;
  resetProgress(): void;
}

const DEFAULT_SETTINGS: Settings = {
  soundEffects: true,
  haptics: true,
  autoPlayAudio: true,
  speechRate: 'normal',
  strictness: 'normal',
  motion: 'system',
};

const makeDeviceId = () => `dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

const initialProgress = (): Omit<PersistedState, 'onboarded' | 'name' | 'language' | 'dailyGoal' | 'deviceId' | 'settings' | 'lastSyncedAt'> => ({
  xp: 0,
  xpByDay: {},
  streak: { current: 0, best: 0, lastActiveDate: null },
  completedLessons: {},
  learnedWords: {},
  achievements: {},
  stats: { perfectLessons: 0, pronunciations: 0, liveSessions: 0, reviews: 0 },
});

export function metricsOf(state: PersistedState): AchievementMetrics {
  return {
    lessons: Object.keys(state.completedLessons).length,
    streak: state.streak.best,
    words: Object.keys(state.learnedWords).length,
    perfect: state.stats.perfectLessons,
    xp: state.xp,
    pronunciations: state.stats.pronunciations,
    chapters: completedChapterCount(state.completedLessons),
    live: state.stats.liveSessions,
  };
}

function snapshotOf(state: PersistedState): ProgressSnapshot {
  return {
    version: 1,
    deviceId: state.deviceId,
    displayName: state.name,
    language: state.language,
    xp: state.xp,
    streak: state.streak.current,
    bestStreak: state.streak.best,
    completedLessons: state.completedLessons,
    learnedWords: state.learnedWords,
    achievements: state.achievements,
    updatedAt: new Date().toISOString(),
  };
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      onboarded: false,
      name: '',
      language: 'en',
      dailyGoal: 30,
      deviceId: makeDeviceId(),
      ...initialProgress(),
      settings: DEFAULT_SETTINGS,
      lastSyncedAt: null,
      hydrated: false,
      lastResult: null,
      syncStatus: { state: 'idle' },

      completeOnboarding: ({ name, language, dailyGoal }) => set({ onboarded: true, name: name.trim(), language, dailyGoal }),
      setName: (name) => set({ name: name.trim() }),
      setLanguage: (language) => set({ language }),
      setDailyGoal: (dailyGoal) => set({ dailyGoal }),
      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),

      recordOutcome: (outcome) => {
        const state = get();
        const now = new Date();
        const nowIso = now.toISOString();
        const today = dateKey(now);
        const accuracy = accuracyOf(outcome);
        const stars = starsFor(accuracy);
        const previous = state.completedLessons[outcome.lessonId];

        // Lições concluídas
        let completedLessons = state.completedLessons;
        let chapterCompleted: string | null = null;
        if (outcome.kind === 'lesson') {
          const record: LessonRecord = {
            completedAt: nowIso,
            bestAccuracy: Math.max(accuracy, previous?.bestAccuracy ?? 0),
            stars: Math.max(stars, previous?.stars ?? 1) as 1 | 2 | 3,
            timesCompleted: (previous?.timesCompleted ?? 0) + 1,
          };
          completedLessons = { ...completedLessons, [outcome.lessonId]: record };
          const lesson = getLesson(outcome.lessonId);
          const chapter = CHAPTERS.find((c) => c.id === lesson?.chapterId);
          if (chapter && !previous && isChapterComplete(chapter, completedLessons)) chapterCompleted = chapter.id;
        }

        // Palavras aprendidas / revisadas
        const learnedWords = { ...state.learnedWords };
        const newIds = outcome.kind === 'lesson' ? getLesson(outcome.lessonId)?.items ?? [] : [];
        for (const id of newIds) {
          if (!learnedWords[id]) learnedWords[id] = { learnedAt: nowIso, lastReviewedAt: nowIso, strength: 1, correct: 0, wrong: 0 };
        }
        for (const { wordId, correct } of outcome.itemResults) {
          if (learnedWords[wordId]) learnedWords[wordId] = updateStrength(learnedWords[wordId], correct, nowIso);
        }

        // XP e sequência
        const xpEarned = xpFor(outcome, !!previous);
        const todayBefore = state.xpByDay[today] ?? 0;
        const xpByDay = { ...state.xpByDay, [today]: todayBefore + xpEarned };
        const { streak, increased } = registerActivity(state.streak, today);

        const stats = {
          perfectLessons: state.stats.perfectLessons + (outcome.kind === 'lesson' && outcome.mistakes === 0 ? 1 : 0),
          pronunciations: state.stats.pronunciations + outcome.pronunciationsPassed,
          liveSessions: state.stats.liveSessions + (outcome.kind === 'live' ? 1 : 0),
          reviews: state.stats.reviews + (outcome.kind === 'review' ? 1 : 0),
        };

        const next: PersistedState = {
          ...state,
          xp: state.xp + xpEarned,
          xpByDay,
          streak,
          completedLessons,
          learnedWords,
          stats,
        };
        const unlockedIds = newlyUnlocked(metricsOf(next), state.achievements);
        const achievements = { ...state.achievements };
        for (const id of unlockedIds) achievements[id] = nowIso;

        const summary: CompletionSummary = {
          xpEarned,
          accuracy,
          stars,
          streak: streak.current,
          streakIncreased: increased,
          newAchievements: unlockedIds,
          chapterCompleted,
          dailyGoalReached: todayBefore < state.dailyGoal && todayBefore + xpEarned >= state.dailyGoal,
        };

        set({ ...next, achievements, lastResult: { outcome, summary } });
        if (progressRepository.enabled) void get().syncNow();
        return summary;
      },

      syncNow: async () => {
        if (!progressRepository.enabled) {
          set({ syncStatus: { state: 'error', message: 'Sincronização na nuvem não configurada.' } });
          return;
        }
        set({ syncStatus: { state: 'syncing' } });
        const result = await progressRepository.push(snapshotOf(get()));
        if (result.ok) set({ lastSyncedAt: result.at, syncStatus: { state: 'idle' } });
        else set({ syncStatus: { state: 'error', message: result.error } });
      },

      resetProgress: () => set({ ...initialProgress(), lastResult: null }),
    }),
    {
      name: 'tagarela-progress',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s): PersistedState => ({
        onboarded: s.onboarded,
        name: s.name,
        language: s.language,
        dailyGoal: s.dailyGoal,
        deviceId: s.deviceId,
        xp: s.xp,
        xpByDay: s.xpByDay,
        streak: s.streak,
        completedLessons: s.completedLessons,
        learnedWords: s.learnedWords,
        achievements: s.achievements,
        stats: s.stats,
        settings: s.settings,
        lastSyncedAt: s.lastSyncedAt,
      }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<PersistedState>;
        return {
          ...current,
          ...p,
          settings: { ...DEFAULT_SETTINGS, ...(p.settings ?? {}) },
          stats: { ...current.stats, ...(p.stats ?? {}) },
        };
      },
      onRehydrateStorage: () => (_state, error) => {
        if (error) console.warn('[store] falha ao restaurar progresso', error);
        useAppStore.setState({ hydrated: true });
      },
    },
  ),
);
