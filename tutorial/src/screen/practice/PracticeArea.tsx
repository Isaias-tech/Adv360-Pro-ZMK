import type { RefObject } from 'react';
import type { Chord } from '../../keyboard/index.ts';
import type { Exercise } from '../../lessons/types.ts';
import type { PracticeState } from '../../practice/index.ts';
import { KeysPractice } from './KeysPractice.tsx';
import { MousePractice } from '../mouse/MousePractice.tsx';
import { VimPractice } from '../vim/VimPractice.tsx';
import type { PracticeProps } from './props.ts';
import { SelfCheckPractice } from './SelfCheckPractice.tsx';
import { TextPractice } from './TextPractice.tsx';

interface Props extends PracticeProps<Exercise> {
  /** False for a self-check that the page cannot see. */
  isListening: boolean;
  held: readonly string[];
  heldRef: RefObject<readonly string[]>;
  onWrongLayout: () => void;
  /** The Vim editor shows the keys of the solution. */
  onKeysShown: () => void;
  labelledBy: string;
  describedBy: string;
}

/** The chords an exercise asks for, when it is about keys. */
function chordsOf(exercise: Exercise): readonly Chord[] {
  switch (exercise.kind) {
    case 'keys':
      return exercise.steps;
    case 'self-check':
      return exercise.chord ? [exercise.chord] : [];
    default:
      return [];
  }
}

export function currentChord(exercise: Exercise, state: PracticeState): Chord | null {
  return chordsOf(exercise)[state.done] ?? null;
}

/** One part per kind of exercise. */
export function PracticeArea({ exercise, isListening, ...shell }: Props) {
  const keysPractice = (
    <KeysPractice {...shell} steps={chordsOf(exercise)} layout={exercise.layout ?? 'us'} />
  );
  switch (exercise.kind) {
    case 'keys':
      return keysPractice;
    case 'self-check':
      return isListening ? keysPractice : <SelfCheckPractice {...shell} exercise={exercise} />;
    case 'text':
      return <TextPractice {...shell} exercise={exercise} />;
    case 'vim':
      return <VimPractice {...shell} exercise={exercise} />;
    case 'mouse':
      return <MousePractice {...shell} exercise={exercise} />;
  }
}
