import type { VimExercise } from '../../lessons/types.ts';
import type { PracticeState } from '../../practice/index.ts';

/** What is left to do once the text is right. Null while it is not, or when it must not be given away. */
export function finishWords(exercise: VimExercise, state: PracticeState, mode: string): string | null {
  const isUnchanged = exercise.start === exercise.expected;
  if (state.status === 'passed' || isUnchanged || state.text !== exercise.expected) {
    return null;
  }
  if (mode !== 'normal') {
    return 'The text is right. Press Esc to finish.';
  }
  switch (exercise.finish) {
    case 'write':
      return 'The text is right. Save it with :w to finish.';
    case 'quit':
      return 'The text is right. Save it and leave Vim to finish: :wq does both.';
    default:
      return null;
  }
}
