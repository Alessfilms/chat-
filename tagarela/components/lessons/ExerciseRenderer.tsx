import React from 'react';
import type { Exercise } from '@/types/content';
import { ListeningExercise } from './ListeningExercise';
import { PronunciationExercise } from './PronunciationExercise';
import { SentenceExercise } from './SentenceExercise';
import { TranslationExercise } from './TranslationExercise';
import { VocabularyExercise } from './VocabularyExercise';
import type { ExerciseProps } from './types';

export function ExerciseRenderer(props: Omit<ExerciseProps, 'exercise'> & { exercise: Exercise }) {
  const { exercise, ...rest } = props;
  switch (exercise.type) {
    case 'pronunciation':
      return <PronunciationExercise exercise={exercise} {...rest} />;
    case 'translation':
      return <TranslationExercise exercise={exercise} {...rest} />;
    case 'listening':
      return <ListeningExercise exercise={exercise} {...rest} />;
    case 'sentence':
      return <SentenceExercise exercise={exercise} {...rest} />;
    case 'vocabulary':
      return <VocabularyExercise exercise={exercise} {...rest} />;
  }
}
