/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerActivity, visibleStreak } from '../features/gamification/streak';
import { levelFromXp, starsFor, xpFor } from '../features/gamification/xp';
import { activeChapter, lessonStatus, nextLesson } from '../features/gamification/progression';
import { newlyUnlocked } from '../features/gamification/achievements';
import { pickReviewWords, updateStrength } from '../features/review/scheduler';
import { CHAPTERS } from '../data/chapters';
import { daysBetween } from '../features/dates';

test('sequência: dia seguido soma, dia pulado reinicia, mesmo dia não muda', () => {
  let { streak, increased } = registerActivity({ current: 0, best: 0, lastActiveDate: null }, '2026-01-01');
  assert.equal(streak.current, 1);
  assert.ok(increased);
  ({ streak, increased } = registerActivity(streak, '2026-01-01'));
  assert.equal(increased, false);
  ({ streak } = registerActivity(streak, '2026-01-02'));
  assert.equal(streak.current, 2);
  ({ streak } = registerActivity(streak, '2026-01-05'));
  assert.equal(streak.current, 1);
  assert.equal(streak.best, 2);
  assert.deepEqual(visibleStreak({ current: 4, best: 4, lastActiveDate: '2026-01-01' }, '2026-01-03'), { count: 0, activeToday: false });
  assert.equal(daysBetween('2026-02-28', '2026-03-01'), 1);
});

test('XP, estrelas e níveis', () => {
  const outcome = { lessonId: 'c1-l1', kind: 'lesson' as const, correctFirstTry: 8, total: 8, mistakes: 0, durationMs: 1, pronunciationsPassed: 0, itemResults: [] };
  assert.equal(xpFor(outcome, false), 10 + 8 + 5);
  assert.equal(xpFor(outcome, true), 5 + 8 + 5);
  assert.equal(starsFor(1), 3);
  assert.equal(starsFor(0.8), 2);
  assert.equal(starsFor(0.3), 1);
  assert.deepEqual(levelFromXp(0), { level: 1, current: 0, needed: 50 });
  assert.deepEqual(levelFromXp(130), { level: 3, current: 5, needed: 100 });
});

test('progressão desbloqueia lições e capítulos em ordem', () => {
  const done = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, { completedAt: '', bestAccuracy: 1, stars: 3 as const, timesCompleted: 1 }]));
  assert.equal(nextLesson({})?.id, 'c1-l1');
  assert.equal(lessonStatus(CHAPTERS[0].lessons[1], {}), 'locked');
  assert.equal(lessonStatus(CHAPTERS[1].lessons[0], {}), 'locked');
  const ch1 = done(CHAPTERS[0].lessons.map((l) => l.id));
  assert.equal(lessonStatus(CHAPTERS[1].lessons[0], ch1), 'current');
  assert.equal(activeChapter(ch1).id, 'c2');
});

test('conquistas desbloqueiam uma única vez', () => {
  const metrics = { lessons: 1, streak: 3, words: 5, perfect: 0, xp: 40, pronunciations: 0, chapters: 0, live: 0 };
  assert.deepEqual(newlyUnlocked(metrics, {}).sort(), ['first_lesson', 'streak_3']);
  assert.deepEqual(newlyUnlocked(metrics, { first_lesson: 'x', streak_3: 'y' }), []);
});

test('revisão prioriza palavras vencidas e fracas', () => {
  const base = { learnedAt: '2026-01-01T00:00:00Z', correct: 0, wrong: 0 };
  const words = {
    strong: { ...base, strength: 5, lastReviewedAt: '2026-01-09T00:00:00Z' },
    weak: { ...base, strength: 0, lastReviewedAt: '2026-01-09T00:00:00Z' },
    old: { ...base, strength: 2, lastReviewedAt: '2026-01-01T00:00:00Z' },
  };
  const picked = pickReviewWords(words, '2026-01-10', 2);
  assert.deepEqual(picked.sort(), ['old', 'weak']);
  assert.equal(updateStrength(words.weak, true, 'now').strength, 1);
  assert.equal(updateStrength(words.weak, false, 'now').strength, 0);
});
