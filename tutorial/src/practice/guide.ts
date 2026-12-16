import { BASE_LAYER, chordsForCharacter, cueBinding, cueChord, cueHeldKey } from '../keyboard/index.ts';
import type { ChordCue, Keyboard } from '../keyboard/index.ts';
import type { Exercise, TextExercise } from '../lessons/types.ts';
import { normalizeText } from './compare.ts';
import type { PracticeState } from './judge.ts';

function nextTextCue(keyboard: Keyboard, exercise: TextExercise, state: PracticeState): ChordCue | null {
  if (state.mistake) {
    return cueChord(keyboard, { key: 'BSPC' });
  }
  const nextCharacter = normalizeText(exercise.expected)[state.text.length] ?? '';
  const chords = chordsForCharacter(keyboard, nextCharacter, exercise.layout ?? 'us');
  const chord = state.accentPending ? chords.at(-1) : chords[0];
  return chord ? cueChord(keyboard, chord) : null;
}

/**
 * The keys and fingers to show now. Null once passed, and where there is no single next key: a text
 * to change, Vim, or a self-check without keys. An accented letter takes two
 * cues: its accent, then the letter.
 */
export function expectedCue(
  keyboard: Keyboard,
  exercise: Exercise,
  state: PracticeState,
): ChordCue | null {
  if (state.status === 'passed') {
    return null;
  }
  switch (exercise.kind) {
    case 'keys': {
      const chord = exercise.steps[state.done];
      return chord ? cueChord(keyboard, chord) : null;
    }
    case 'self-check':
      if (exercise.binding) {
        return cueBinding(keyboard, exercise.binding);
      }
      return exercise.chord ? cueChord(keyboard, exercise.chord) : null;
    case 'mouse':
      return { layer: BASE_LAYER, cues: exercise.held.map((held) => cueHeldKey(keyboard, held)) };
    case 'text':
      return exercise.start === undefined ? nextTextCue(keyboard, exercise, state) : null;
    case 'vim':
      return null;
  }
}

/** Whether the page should listen. If not, only the owner's confirmation passes the exercise. */
export function pageCanSee(exercise: Exercise, keyboardLocked: boolean): boolean {
  if (exercise.kind !== 'self-check') {
    return true;
  }
  return keyboardLocked && exercise.chord !== undefined && !exercise.alwaysTaken;
}
