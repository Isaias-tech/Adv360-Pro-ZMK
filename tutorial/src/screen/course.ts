import { lessons } from '../lessons/index.ts';
import { lessonExercises } from '../lessons/types.ts';
import type { Lesson } from '../lessons/types.ts';
import { isLessonOpen } from '../practice/index.ts';
import type { Progress } from '../progress/progress.ts';

export type LessonStatus = 'done' | 'open' | 'locked';

export function lessonStatus(lesson: Lesson, progress: Progress): LessonStatus {
  if (progress.finishedLessons.includes(lesson.id)) {
    return 'done';
  }
  return isLessonOpen(lesson, progress) ? 'open' : 'locked';
}

export function findLesson(id: string | null): Lesson | undefined {
  return lessons.find((lesson) => lesson.id === id);
}

export function lessonNumber(lesson: Lesson): number {
  return lessons.filter(({ track }) => track === lesson.track).indexOf(lesson) + 1;
}

export function lessonHref(lesson: Lesson): string {
  return `#/${lesson.id}`;
}

export function passedCount(lesson: Lesson, progress: Progress): number {
  return lessonExercises(lesson).filter(({ id }) => id in progress.passedExercises).length;
}

/** Where to go on in a lesson: the exercise opened last if it is not passed, else the first left. */
export function resumeIndex(lesson: Lesson, progress: Progress): number {
  const exercises = lessonExercises(lesson);
  const isLeft = (id: string) => !(id in progress.passedExercises);
  const last = exercises.findIndex(({ id }) => id === progress.lastExercise && isLeft(id));
  if (last !== -1) {
    return last;
  }
  return Math.max(0, exercises.findIndex(({ id }) => isLeft(id)));
}

/** The lesson to continue: the one opened last, else the first that is open. */
export function nextLesson(progress: Progress): Lesson | null {
  const unfinished = lessons.filter((lesson) => lessonStatus(lesson, progress) === 'open');
  const last = unfinished.find((lesson) =>
    lessonExercises(lesson).some(({ id }) => id === progress.lastExercise),
  );
  return last ?? unfinished[0] ?? null;
}

/** What opens when this lesson is finished. */
export function lessonsAfter(lesson: Lesson): Lesson[] {
  return lessons.filter(({ needs }) => needs === lesson.id);
}
