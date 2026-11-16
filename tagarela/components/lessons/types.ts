import type { CharacterId, Exercise } from '@/types/content';

export interface ResolveInput {
  correct: boolean;
  skipped?: boolean;
  /** Texto exibido como resposta correta no feedback. */
  correctText?: string;
  /** Avança direto, sem folha de feedback (ex.: cartão de vocabulário). */
  silent?: boolean;
}

export interface ExerciseProps<T extends Exercise['type'] = Exercise['type']> {
  exercise: Extract<Exercise, { type: T }>;
  character: CharacterId;
  /** true enquanto a folha de feedback está visível (bloqueia interações). */
  locked: boolean;
  onResolve: (result: ResolveInput) => void;
}
