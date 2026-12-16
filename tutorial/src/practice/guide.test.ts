import { describe, expect, test } from 'vitest';
import { fixtureKeyboard as keyboard } from '../keyboard/fixtures/keyboard.ts';
import { keyFace } from '../keyboard/index.ts';
import type { Exercise, KeysExercise, SelfCheckExercise } from '../lessons/types.ts';
import { expectedCue, pageCanSee } from './guide.ts';
import { judge, startExercise } from './judge.ts';
import type { PracticeInput } from './judge.ts';

const base = { id: 'test', ask: '' };

function labels(exercise: Exercise, ...inputs: PracticeInput[]) {
  const state = inputs.reduce((now, input) => judge(exercise, now, input), startExercise(exercise));
  return expectedCue(keyboard, exercise, state)?.cues.map(
    ({ role, keys }) => `${role} ${keys.map((key) => keyFace(keyboard, key, 0, 'windows').label).join('/')}`,
  );
}

describe('expectedCue', () => {
  const keys: Exercise = {
    ...base,
    kind: 'keys',
    steps: [{ key: 'A' }, { held: ['RCTRL'], key: 'C' }],
  };
  const text: Exercise = { ...base, kind: 'text', expected: 'aB' };

  test('shows the next chord, and nothing once passed', () => {
    expect(labels(keys)).toEqual(['press A']);
    const first: PracticeInput = { type: 'press', code: 'KeyA', held: [] };
    expect(labels(keys, first)).toEqual(['hold Ctrl', 'press C']);
    const second: PracticeInput = { type: 'press', code: 'KeyC', held: ['ControlRight'] };
    expect(labels(keys, first, second)).toBeUndefined();
  });

  test('shows the next character of a text, or Backspace after a mistake', () => {
    expect(labels(text)).toEqual(['press A']);
    expect(labels(text, { type: 'text', text: 'a' })).toEqual(['hold Shift', 'press B']);
    expect(labels(text, { type: 'text', text: 'ab' })).toEqual(['press Bksp']);
  });

  test('follows the layout of the exercise', () => {
    expect(labels({ ...base, kind: 'text', layout: 'es', expected: 'ñ' })).toEqual(['press ;']);
  });

  test('shows the accent of an accented letter, then the letter', () => {
    const word: Exercise = { ...base, kind: 'text', layout: 'es', expected: 'úü' };
    const accent: PracticeInput = { type: 'accent' };
    expect(labels(word)).toEqual(['press [']);
    expect(labels(word, accent)).toEqual(['press U']);
    expect(labels(word, accent, { type: 'text', text: 'ú' })).toEqual(['hold Shift', 'press [']);
  });

  test('shows a key known only by its binding', () => {
    const version: Exercise = { ...base, kind: 'self-check', place: '', binding: '&macro_ver' };
    expect(labels(version)).toEqual(['hold Mod', 'press V']);
  });

  test('shows the keys to hold for the mouse, and the chord of a self-check', () => {
    expect(labels({ ...base, kind: 'mouse', held: ['SPACE'], action: 'drag' })).toEqual(['hold Space']);
    expect(
      labels({ ...base, kind: 'self-check', place: '', chord: { held: ['LALT'], key: 'TAB' } }),
    ).toEqual(['hold Alt', 'press Tab']);
  });

  test.each<Exercise>([
    { ...base, kind: 'text', start: 'a b', expected: 'b' },
    { ...base, kind: 'vim', hint: 'x', solution: ['x'], start: 'a', expected: '' },
    { ...base, kind: 'self-check', place: '' },
    { ...base, kind: 'text', expected: 'é' },
  ])('shows no key when there is no single next one: %j', (exercise) => {
    expect(labels(exercise)).toBeUndefined();
  });
});

describe('pageCanSee', () => {
  const selfCheck: SelfCheckExercise = { ...base, kind: 'self-check', place: 'Windows' };
  const keys: KeysExercise = { ...base, kind: 'keys', steps: [{ key: 'A' }], canBeTaken: true };

  test('sees a self-check only with a chord and the keyboard locked', () => {
    const withChord: SelfCheckExercise = { ...selfCheck, chord: { key: 'F11' } };
    expect(pageCanSee(withChord, true)).toBe(true);
    expect(pageCanSee(withChord, false)).toBe(false);
    expect(pageCanSee({ ...withChord, alwaysTaken: true }, true)).toBe(false);
    expect(pageCanSee(selfCheck, true)).toBe(false);
    expect(pageCanSee(keys, false)).toBe(true);
  });
});
