import type { Chapter, Lesson } from '../../types/content';
import type { LessonRecord } from '../../types/progress';
import { CHAPTERS } from '../../data/chapters';

export type LessonStatus = 'completed' | 'current' | 'locked';

export function isChapterComplete(chapter: Chapter, completed: Record<string, LessonRecord>): boolean {
  return chapter.lessons.every((l) => !!completed[l.id]);
}

export function isChapterUnlocked(chapter: Chapter, completed: Record<string, LessonRecord>): boolean {
  const index = CHAPTERS.findIndex((c) => c.id === chapter.id);
  return index <= 0 || isChapterComplete(CHAPTERS[index - 1], completed);
}

export function lessonStatus(lesson: Lesson, completed: Record<string, LessonRecord>): LessonStatus {
  if (completed[lesson.id]) return 'completed';
  const chapter = CHAPTERS.find((c) => c.id === lesson.chapterId);
  if (!chapter || !isChapterUnlocked(chapter, completed)) return 'locked';
  const index = chapter.lessons.findIndex((l) => l.id === lesson.id);
  const previous = chapter.lessons[index - 1];
  return !previous || completed[previous.id] ? 'current' : 'locked';
}

/** Próxima lição a fazer (a primeira não concluída e desbloqueada) ou null se tudo concluído. */
export function nextLesson(completed: Record<string, LessonRecord>): Lesson | null {
  for (const chapter of CHAPTERS) {
    for (const lesson of chapter.lessons) {
      if (lessonStatus(lesson, completed) === 'current') return lesson;
    }
  }
  return null;
}

/** Capítulo que a Home deve destacar. */
export function activeChapter(completed: Record<string, LessonRecord>): Chapter {
  const next = nextLesson(completed);
  return CHAPTERS.find((c) => c.id === next?.chapterId) ?? CHAPTERS[CHAPTERS.length - 1];
}

export function chapterProgress(chapter: Chapter, completed: Record<string, LessonRecord>) {
  const done = chapter.lessons.filter((l) => completed[l.id]).length;
  return { done, total: chapter.lessons.length, remaining: chapter.lessons.length - done, ratio: done / chapter.lessons.length };
}

export function completedChapterCount(completed: Record<string, LessonRecord>): number {
  return CHAPTERS.filter((c) => isChapterComplete(c, completed)).length;
}
