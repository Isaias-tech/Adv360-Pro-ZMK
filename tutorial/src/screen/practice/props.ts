import type { Exercise } from '../../lessons/types.ts';
import type { PracticeInput, PracticeState } from '../../practice/index.ts';

/**
 * What the shell gives to the part that listens. The shell judges, saves, pauses, moves the focus
 * and names the exercise; the part turns what the owner does into `PracticeInput`.
 */
export interface PracticeProps<Kind extends Exercise> {
  exercise: Kind;
  state: PracticeState;
  /** The shell also makes the part inert, so that nothing in it can be reached. */
  paused: boolean;
  onInput: (input: PracticeInput) => void;
}
