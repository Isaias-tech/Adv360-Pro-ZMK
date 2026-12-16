import { lessonExercises } from '../lessons/types.ts';
import type { Lesson } from '../lessons/types.ts';
import { mergeProgress } from '../progress/progress.ts';
import type { PassedBy, Progress } from '../progress/progress.ts';

function macName(lessonId: string): string {
  return `mac-${lessonId}`;
}

/** What a lesson is called in the saved list of finished lessons. */
function finishedName(lesson: Lesson): string {
  return lesson.finishedApart ? macName(lesson.id) : lesson.id;
}

export function isLessonFinished(lesson: Lesson, progress: Progress): boolean {
  return progress.finishedLessons.includes(finishedName(lesson));
}

/** A finished lesson stays open, also when it comes to need a new lesson. */
export function isLessonOpen(lesson: Lesson, progress: Progress): boolean {
  return (
    lesson.needs === null ||
    progress.finishedLessons.includes(lesson.needs) ||
    progress.finishedLessons.includes(macName(lesson.needs)) ||
    isLessonFinished(lesson, progress)
  );
}

/**
 * Adds a passed exercise, and each version of its lesson once all the exercises of that version are
 * passed: the last one left in Windows may be one that a Mac shares, and be passed there.
 */
export function passExercise(
  progress: Progress,
  versions: readonly Lesson[],
  exerciseId: string,
  passedBy: PassedBy,
): Progress {
  const withExercise = mergeProgress(progress, {
    passedExercises: { [exerciseId]: passedBy },
    finishedLessons: [],
    lastExercise: null,
  });
  const finished = versions.filter((version) =>
    lessonExercises(version).every(({ id }) => id in withExercise.passedExercises),
  );
  return mergeProgress(withExercise, {
    passedExercises: {},
    finishedLessons: finished.map(finishedName),
    lastExercise: null,
  });
}
