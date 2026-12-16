import { lessonExercises } from '../lessons/types.ts';
import type { Lesson } from '../lessons/types.ts';
import { mergeProgress } from '../progress/progress.ts';
import type { PassedBy, Progress } from '../progress/progress.ts';

/** A finished lesson stays open, also when it comes to need a new lesson. */
export function isLessonOpen(lesson: Lesson, progress: Progress): boolean {
  return (
    lesson.needs === null ||
    progress.finishedLessons.includes(lesson.needs) ||
    progress.finishedLessons.includes(lesson.id)
  );
}

/** Adds a passed exercise, and the lesson once all its exercises are passed. */
export function passExercise(
  progress: Progress,
  lesson: Lesson,
  exerciseId: string,
  passedBy: PassedBy,
): Progress {
  const withExercise = mergeProgress(progress, {
    passedExercises: { [exerciseId]: passedBy },
    finishedLessons: [],
    lastExercise: null,
  });
  const isFinished = lessonExercises(lesson).every(({ id }) => id in withExercise.passedExercises);
  return isFinished
    ? mergeProgress(withExercise, {
        passedExercises: {},
        finishedLessons: [lesson.id],
        lastExercise: null,
      })
    : withExercise;
}
