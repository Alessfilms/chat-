import type { Exercise } from '../../types/content';

/** Máquina de estados de uma sessão de lição — independente de UI. */
export interface SessionState {
  queue: Exercise[];
  index: number;
  /** Quantos exercícios originais existem (para a barra de progresso). */
  total: number;
  /** IDs dos exercícios já resolvidos corretamente. */
  done: string[];
  /** IDs errados pelo menos uma vez. */
  missed: string[];
  pronunciationsPassed: number;
  itemResults: Record<string, boolean>;
  phase: 'answering' | 'feedback' | 'finished';
  lastFeedback: { correct: boolean; skipped: boolean; correctText?: string } | null;
  startedAt: number;
}

export type SessionAction =
  | { type: 'resolve'; correct: boolean; skipped?: boolean; correctText?: string; silent?: boolean }
  | { type: 'continue' }
  | { type: 'restart'; exercises: Exercise[]; now: number };

export function createSession(exercises: Exercise[], now: number): SessionState {
  return {
    queue: exercises,
    index: 0,
    total: exercises.length,
    done: [],
    missed: [],
    pronunciationsPassed: 0,
    itemResults: {},
    phase: exercises.length ? 'answering' : 'finished',
    lastFeedback: null,
    startedAt: now,
  };
}

function baseId(exercise: Exercise) {
  return exercise.id.replace(/-retry\d+$/, '');
}

function advance(state: SessionState): SessionState {
  const next = state.index + 1;
  return { ...state, index: next, lastFeedback: null, phase: next >= state.queue.length ? 'finished' : 'answering' };
}

export function sessionReducer(state: SessionState, action: SessionAction): SessionState {
  switch (action.type) {
    case 'restart':
      return createSession(action.exercises, action.now);
    case 'resolve': {
      if (state.phase !== 'answering') return state;
      const current = state.queue[state.index];
      const id = baseId(current);
      const firstAttempt = !state.missed.includes(id);
      const itemResults = { ...state.itemResults };
      if (current.type !== 'vocabulary') {
        itemResults[current.wordId] = (itemResults[current.wordId] ?? true) && action.correct && firstAttempt;
      }
      let queue = state.queue;
      let missed = state.missed;
      if (!action.correct) {
        missed = firstAttempt ? [...missed, id] : missed;
        // Exercícios errados voltam para o fim da fila (no máximo uma repetição).
        // Pronúncia e exercícios pulados não voltam.
        const retries = state.queue.filter((e) => baseId(e) === id).length;
        if (!action.skipped && retries < 2 && current.type !== 'pronunciation') {
          queue = [...queue, { ...current, id: `${id}-retry${retries}` }];
        }
      }
      const done = action.correct ? [...state.done, id] : state.done;
      const pronunciationsPassed = state.pronunciationsPassed + (current.type === 'pronunciation' && action.correct ? 1 : 0);
      const next: SessionState = {
        ...state,
        queue,
        missed,
        done,
        itemResults,
        pronunciationsPassed,
        lastFeedback: { correct: action.correct, skipped: !!action.skipped, correctText: action.correctText },
        phase: 'feedback',
      };
      return action.silent ? advance(next) : next;
    }
    case 'continue':
      return state.phase === 'feedback' ? advance(state) : state;
    default:
      return state;
  }
}

/** Progresso 0–1 para a barra: conta exercícios originais concluídos. */
export function sessionProgress(state: SessionState): number {
  if (state.phase === 'finished') return 1;
  const resolvedOriginals = new Set(state.queue.slice(0, state.index + (state.phase === 'feedback' ? 1 : 0)).map(baseId)).size;
  return Math.min(1, resolvedOriginals / Math.max(1, state.total));
}

export function sessionStats(state: SessionState, now: number) {
  const scored = state.queue.slice(0, state.total).filter((e) => e.type !== 'vocabulary');
  const correctFirstTry = scored.filter((e) => !state.missed.includes(baseId(e))).length;
  return {
    total: scored.length,
    correctFirstTry,
    mistakes: state.missed.length,
    durationMs: now - state.startedAt,
    pronunciationsPassed: state.pronunciationsPassed,
    itemResults: Object.entries(state.itemResults).map(([wordId, correct]) => ({ wordId, correct })),
  };
}
