import type { Exercise, Inline, Lesson } from '../types.ts';

/** Ctrl inside Vim is the same key on a Mac: there only its name is another one. */
function macName(text: string): string {
  return text.replaceAll('Git Bash', 'Terminal').replaceAll('Ctrl', 'Control');
}

function renameInline(inline: Inline): Inline {
  return typeof inline === 'string' ? macName(inline) : inline;
}

function renameExercise(exercise: Exercise): Exercise {
  switch (exercise.kind) {
    case 'vim':
      return { ...exercise, hint: macName(exercise.hint) };
    case 'self-check':
      return {
        ...exercise,
        place: macName(exercise.place),
        steps: exercise.steps?.map((step) => ('text' in step ? { text: macName(step.text) } : step)),
      };
    default:
      return exercise;
  }
}

/**
 * A Vim chapter in the words of a Mac. Only what the owner reads changes: code, commands and
 * solutions stay. What a Mac does in another way is written in the chapter itself.
 */
export function withMacNames(lesson: Lesson): Lesson {
  return {
    ...lesson,
    parts: lesson.parts.map((part) => ({
      ...part,
      text: part.text.map((paragraph) => paragraph.map(renameInline)),
      exercises: part.exercises.map(renameExercise),
    })),
  };
}
