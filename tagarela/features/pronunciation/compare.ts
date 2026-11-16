import { canonicalWords, levenshtein, wordSimilarity } from '../text';

export type Strictness = 'relaxed' | 'normal' | 'strict';

export const PASS_THRESHOLD: Record<Strictness, number> = {
  relaxed: 0.6,
  normal: 0.75,
  strict: 0.9,
};

export type WordStatus = 'ok' | 'close' | 'missed';

export interface PronunciationResult {
  score: number;
  passed: boolean;
  heard: string;
  words: { text: string; status: WordStatus }[];
}

/**
 * Alinha as palavras esperadas com a transcrição (edit distance com custo
 * proporcional à similaridade) e devolve o status de cada palavra esperada.
 */
function scoreOne(expected: string, heard: string, strictness: Strictness): PronunciationResult {
  const displayWords = expected.split(/\s+/).filter(Boolean);
  const target = canonicalWords(expected);
  const said = canonicalWords(heard);

  // Matriz de alinhamento para descobrir qual palavra dita casa com qual esperada.
  const n = target.length;
  const m = said.length;
  const cost: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = 0; i <= n; i++) cost[i][0] = i;
  for (let j = 0; j <= m; j++) cost[0][j] = j * 0.5; // palavras extras custam menos
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const sub = 1 - wordSimilarity(target[i - 1], said[j - 1]);
      cost[i][j] = Math.min(cost[i - 1][j] + 1, cost[i][j - 1] + 0.5, cost[i - 1][j - 1] + sub);
    }
  }
  // Backtrack
  const sims = new Array<number>(n).fill(0);
  let i = n;
  let j = m;
  while (i > 0 && j > 0) {
    const sub = 1 - wordSimilarity(target[i - 1], said[j - 1]);
    if (Math.abs(cost[i][j] - (cost[i - 1][j - 1] + sub)) < 1e-9) {
      sims[i - 1] = 1 - sub;
      i--;
      j--;
    } else if (Math.abs(cost[i][j] - (cost[i - 1][j] + 1)) < 1e-9) {
      i--;
    } else {
      j--;
    }
  }

  const extra = Math.max(0, m - n);
  const base = n === 0 ? 0 : sims.reduce((a, b) => a + b, 0) / n;
  const score = Math.max(0, Math.min(1, base - extra * 0.05));
  const status = (s: number): WordStatus => (s >= 0.85 ? 'ok' : s >= 0.5 ? 'close' : 'missed');

  // Mapeia o status das palavras canônicas de volta para as palavras exibidas
  // (uma contração exibida como "I'm" corresponde a duas canônicas).
  let cursor = 0;
  const words = displayWords.map((text) => {
    const span = Math.max(1, canonicalWords(text).length);
    const slice = sims.slice(cursor, cursor + span);
    cursor += span;
    const avg = slice.length ? slice.reduce((a, b) => a + b, 0) / slice.length : 0;
    return { text, status: status(avg) };
  });

  return { score, passed: score >= PASS_THRESHOLD[strictness], heard, words };
}

/** Avalia todas as alternativas devolvidas pelo reconhecedor e fica com a melhor. */
export function scorePronunciation(expected: string, alternatives: string[], strictness: Strictness = 'normal'): PronunciationResult {
  const candidates = alternatives.map((a) => a.trim()).filter(Boolean);
  if (candidates.length === 0) {
    return {
      score: 0,
      passed: false,
      heard: '',
      words: expected.split(/\s+/).filter(Boolean).map((text) => ({ text, status: 'missed' as const })),
    };
  }
  return candidates
    .map((c) => scoreOne(expected, c, strictness))
    .reduce((best, r) => (r.score > best.score ? r : best));
}

/** Melhor correspondência entre várias respostas aceitas (usado na prática ao vivo). */
export function bestReplyMatch(replies: string[], alternatives: string[], strictness: Strictness = 'normal') {
  return replies
    .map((reply) => ({ reply, result: scorePronunciation(reply, alternatives, strictness) }))
    .reduce((best, r) => (r.result.score > best.result.score ? r : best));
}

export { levenshtein };
