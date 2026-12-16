import { useCallback, useReducer } from 'react';
import type { Exercise } from '../lessons/types.ts';
import { judge, startExercise } from '../practice/index.ts';
import type { PracticeInput, PracticeState } from '../practice/index.ts';
import type { PressMark } from './keyboard/KeyboardDrawing.tsx';

interface ExerciseRun {
  practice: PracticeState;
  /** The last key pressed, and what came of it. */
  mark: PressMark | null;
  /** The last character was not one of this exercise's Windows layout. */
  wrongLayout: boolean;
  /** Counts what was done, so that a pause in it can be noticed. */
  inputs: number;
}

type ExerciseEvent =
  | { type: 'input'; exercise: Exercise; input: PracticeInput }
  | { type: 'wrong-layout' }
  | { type: 'restart'; exercise: Exercise };

function begin(exercise: Exercise): ExerciseRun {
  return { practice: startExercise(exercise), mark: null, wrongLayout: false, inputs: 0 };
}

function markFor(input: PracticeInput, before: PracticeState, after: PracticeState): PressMark | null {
  if (input.type !== 'press') {
    return null;
  }
  if (after.status === 'wrong') {
    return { code: input.code, result: 'wrong' };
  }
  return after.done > before.done ? { code: input.code, result: 'right' } : null;
}

function reduce(run: ExerciseRun, event: ExerciseEvent): ExerciseRun {
  switch (event.type) {
    case 'restart':
      return begin(event.exercise);
    case 'wrong-layout':
      return { ...run, mark: null, wrongLayout: true, inputs: run.inputs + 1 };
    case 'input': {
      const practice = judge(event.exercise, run.practice, event.input);
      return {
        practice,
        mark: markFor(event.input, run.practice, practice),
        wrongLayout: false,
        inputs: run.inputs + 1,
      };
    }
  }
}

export function useExercise(exercise: Exercise) {
  const [run, dispatch] = useReducer(reduce, exercise, begin);

  const sendInput = useCallback(
    (input: PracticeInput) => dispatch({ type: 'input', exercise, input }),
    [exercise],
  );
  const reportWrongLayout = useCallback(() => dispatch({ type: 'wrong-layout' }), []);
  const restart = useCallback(() => dispatch({ type: 'restart', exercise }), [exercise]);

  return { ...run, sendInput, reportWrongLayout, restart };
}
