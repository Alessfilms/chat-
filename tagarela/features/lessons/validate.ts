import type { Exercise } from '../../types/content';
import { sameMeaningText } from '../text';

export type Answer = { kind: 'choice'; value: string } | { kind: 'tokens'; value: string[] };

export function isAnswerCorrect(exercise: Exercise, answer: Answer): boolean {
  switch (exercise.type) {
    case 'translation':
    case 'listening':
      return answer.kind === 'choice' && sameMeaningText(answer.value, exercise.answer);
    case 'sentence':
      return answer.kind === 'tokens' && sameMeaningText(answer.value.join(' '), exercise.tokens.join(' '));
    default:
      return false;
  }
}

export function correctAnswerText(exercise: Exercise, en: string): string {
  switch (exercise.type) {
    case 'translation':
    case 'listening':
      return exercise.answer;
    default:
      return en;
  }
}
