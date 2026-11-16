import type { WordRecord } from '../../types/progress';
import { daysBetween } from '../dates';

/** Intervalo (dias) até a próxima revisão, por força de memória 0–5. */
const INTERVALS = [0, 1, 2, 4, 7, 14];

export function isDue(record: WordRecord, today: string): boolean {
  const last = record.lastReviewedAt.slice(0, 10);
  return daysBetween(last, today) >= INTERVALS[Math.max(0, Math.min(5, record.strength))];
}

/** Escolhe até `limit` palavras: primeiro as vencidas, depois as mais fracas. */
export function pickReviewWords(words: Record<string, WordRecord>, today: string, limit = 8): string[] {
  const entries = Object.entries(words);
  const score = ([, r]: [string, WordRecord]) => r.strength * 10 - daysBetween(r.lastReviewedAt.slice(0, 10), today);
  const due = entries.filter(([, r]) => isDue(r, today)).sort((a, b) => score(a) - score(b));
  const rest = entries.filter(([, r]) => !isDue(r, today)).sort((a, b) => score(a) - score(b));
  return [...due, ...rest].slice(0, limit).map(([id]) => id);
}

export function updateStrength(record: WordRecord, correct: boolean, nowIso: string): WordRecord {
  return {
    ...record,
    strength: Math.max(0, Math.min(5, record.strength + (correct ? 1 : -1))),
    correct: record.correct + (correct ? 1 : 0),
    wrong: record.wrong + (correct ? 0 : 1),
    lastReviewedAt: nowIso,
  };
}

export function dueCount(words: Record<string, WordRecord>, today: string): number {
  return Object.values(words).filter((r) => isDue(r, today)).length;
}
