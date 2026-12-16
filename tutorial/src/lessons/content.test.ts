import { describe, expect, test } from 'vitest';
import {
  BASE_LAYER,
  chordsForCharacter,
  cueBinding,
  cueChord,
  cueHeldKey,
  findKeys,
  keyFace,
  keyInfo,
  keyboard,
  matchingKeys,
} from '../keyboard/index.ts';
import type { Chord, ChordCue, HeldKey, KeyName } from '../keyboard/index.ts';
import { parseAction } from '../keyboard/keymap.ts';
import { judge, startExercise } from '../practice/index.ts';
import type { PracticeInput } from '../practice/index.ts';
import { lessons } from './index.ts';
import { lessonExercises } from './types.ts';
import type { Exercise, Lesson, Statement } from './types.ts';

/** These run over every lesson, so a new lesson needs no new test here. */

const parts = lessons.flatMap((lesson) => lesson.parts);
const exercises = lessons.flatMap(lessonExercises);

function exerciseCount(lessonId: string): number {
  const lesson = lessons.find(({ id }) => id === lessonId);
  if (!lesson) {
    throw new Error(`There is no lesson "${lessonId}".`);
  }
  return lessonExercises(lesson).length;
}

function chordsOf(exercise: Exercise): Chord[] {
  switch (exercise.kind) {
    case 'keys':
      return exercise.steps;
    case 'self-check':
      return exercise.chord ? [exercise.chord] : [];
    case 'text':
      return [...(exercise.start === undefined ? exercise.expected : '')].flatMap((character) =>
        chordsForCharacter(keyboard, character, exercise.layout ?? 'us'),
      );
    case 'mouse':
    case 'vim':
      return [];
  }
}

function heldKeysOf(exercise: Exercise): readonly HeldKey[] {
  return exercise.kind === 'mouse' ? exercise.held : [];
}

function expectKeysExist({ cues }: ChordCue, name: string) {
  for (const cue of cues) {
    expect(cue.keys.length, `keys for ${name}`).toBeGreaterThan(0);
  }
}

/** The presses for a chord: the modifiers one by one, then the key, with nothing let go. */
function pressesFor({ held = [], key }: Chord): PracticeInput[] {
  const codes = [...held.map((modifier) => matchingKeys(modifier)[0]!), key].map(
    (name) => keyInfo(name).code,
  );
  return codes.map((code, index) => ({ type: 'press', code, held: codes.slice(0, index) }));
}

function inputsThatPass(exercise: Exercise): PracticeInput[] | null {
  switch (exercise.kind) {
    case 'keys':
      return exercise.steps.flatMap(pressesFor);
    case 'text':
      return [{ type: 'text', text: exercise.expected }];
    case 'vim':
    case 'mouse':
    case 'self-check':
      return null;
  }
}

function layerNumber(id: string): number {
  const layer = keyboard.layers.find((each) => each.id === id);
  if (!layer) {
    throw new Error(`The keymap has no layer "${id}".`);
  }
  return layer.number;
}

function expectTrue(statement: Statement) {
  if ('missingKey' in statement) {
    const bindings = keyboard.keys.flatMap((key) => Object.values(key.actions));
    const sendsIt = bindings.some(
      (action) =>
        (action.kind === 'key' && action.key === statement.missingKey) ||
        (action.kind === 'other' && action.raw.split(/\W+/).includes(statement.missingKey)),
    );
    expect(sendsIt, `a key that sends ${statement.missingKey}`).toBe(false);
    return;
  }
  if ('does' in statement) {
    const [key] = findKeys(keyboard, statement.at, BASE_LAYER);
    const action = key?.actions[layerNumber(statement.layer)];
    expect(action, `${statement.layer} with ${statement.at}`).toEqual(
      parseAction(statement.does),
    );
    return;
  }
  if ('layerKeys' in statement) {
    const number = layerNumber(statement.layerKeys);
    const places = keyboard.keys
      .filter((key) => {
        const action = key.actions[BASE_LAYER];
        return (
          (action?.kind === 'hold-layer' || action?.kind === 'toggle-layer') && action.layer === number
        );
      })
      .map(({ hand, place }) => ({ hand, place }));
    expect(places, statement.layerKeys).toEqual(statement.are);
    return;
  }
  const { key, ...said } = statement;
  expect(findKeys(keyboard, key, BASE_LAYER), key).toEqual([expect.objectContaining(said)]);
}

test('lesson ids, and exercise ids over all lessons, are unique', () => {
  const lessonIds = lessons.map(({ id }) => id);
  const exerciseIds = exercises.map(({ id }) => id);
  expect(lessonIds).toEqual([...new Set(lessonIds)]);
  expect(exerciseIds).toEqual([...new Set(exerciseIds)]);
});

test('the first lesson needs nothing, and every other one a lesson before it', () => {
  lessons.forEach((lesson, index) => {
    const before = lessons.slice(0, index).map(({ id }) => id);
    if (index === 0) {
      expect(lesson.needs).toBeNull();
    } else {
      expect(before, lesson.id).toContain(lesson.needs);
    }
  });
});

test('the main lessons open one after the other, in the order of the list', () => {
  const main = lessons.filter(({ track }) => track === 'main');
  expect(main.map(({ needs }) => needs)).toEqual([null, ...main.slice(0, -1).map(({ id }) => id)]);
});

test('Vim and writing open side by side, after the last main lesson', () => {
  const lastMain = lessons.filter(({ track }) => track === 'main').at(-1);
  for (const track of ['vim', 'writing']) {
    const [first] = lessons.filter((lesson) => lesson.track === track);
    if (first) {
      expect(first.needs, first.id).toBe(lastMain?.id);
    }
  }
});

test('the home row lesson is shorter than the thumb lesson', () => {
  expect(exerciseCount('columns')).toBeLessThan(exerciseCount('thumbs'));
});

describe.each(lessons.map((lesson): [string, Lesson] => [lesson.id, lesson]))('lesson %s', (_, lesson) => {
  test('has an outcome, and text and exercises in every part', () => {
    expect(lesson.outcome).not.toBe('');
    for (const part of lesson.parts) {
      expect(part.text.length, part.heading).toBeGreaterThan(0);
      expect(part.exercises.length, part.heading).toBeGreaterThan(0);
    }
  });
});

describe.each(parts.map((part) => [part.heading, part] as const))('the text of "%s"', (_, part) => {
  test('says what the keymap says', () => {
    for (const statement of part.statements ?? []) {
      expectTrue(statement);
    }
  });

  test('names only keys that the keymap has', () => {
    const named = part.text.flat().flatMap((word): KeyName[] =>
      typeof word === 'object' && 'key' in word ? [word.key] : [],
    );
    for (const key of named) {
      expectKeysExist(cueChord(keyboard, { key }), key);
    }
  });
});

describe.each(exercises.map((exercise) => [exercise.id, exercise] as const))('exercise %s', (_, exercise) => {
  test('asks only for keys that the keymap has, each with a finger', () => {
    for (const chord of chordsOf(exercise)) {
      expectKeysExist(cueChord(keyboard, chord), chord.key);
    }
    if (exercise.kind === 'self-check' && exercise.binding) {
      expectKeysExist(cueBinding(keyboard, exercise.binding), exercise.binding);
    }
    for (const held of heldKeysOf(exercise)) {
      expect(cueHeldKey(keyboard, held).keys.length, held).toBeGreaterThan(0);
    }
  });

  test('passes when its keys are pressed or its text is typed', () => {
    const inputs = inputsThatPass(exercise);
    if (!inputs) {
      return;
    }
    const start = startExercise(exercise);
    const statuses = inputs.reduce(
      (states, input) => [...states, judge(exercise, states.at(-1)!, input)],
      [start],
    ).map(({ status }) => status);
    expect(statuses.at(-1)).toBe('passed');
    expect(statuses).not.toContain('wrong');
  });

  test('asks for something', () => {
    expect(exercise.ask).not.toBe('');
    if (exercise.kind === 'keys') {
      expect(exercise.steps.length).toBeGreaterThan(0);
    }
    if (exercise.kind === 'mouse') {
      expect(exercise.held.length).toBeGreaterThan(0);
    }
  });

  test('never asks for both Shifts, which leave an exercise', () => {
    for (const { held = [], key } of chordsOf(exercise)) {
      const shifts = [...held, key].filter((each) => matchingKeys('SHIFT').includes(each as KeyName));
      expect(shifts.length).toBeLessThan(2);
    }
  });

  test('never asks for the bootloader, Bluetooth or Studio', () => {
    for (const chord of chordsOf(exercise)) {
      const { layer, cues } = cueChord(keyboard, chord);
      const faces = cues.flatMap(({ keys }) => keys).map((key) => keyFace(keyboard, key, layer));
      expect(faces.some((face) => face.neverPress)).toBe(false);
    }
    if (exercise.kind === 'self-check' && exercise.binding) {
      const { layer, cues } = cueBinding(keyboard, exercise.binding);
      const faces = cues.flatMap(({ keys }) => keys).map((key) => keyFace(keyboard, key, layer));
      expect(faces.some((face) => face.neverPress)).toBe(false);
    }
    const steps = exercise.kind === 'self-check' ? (exercise.steps ?? []) : [];
    const words = [exercise.ask, ...steps.map((step) => ('text' in step ? step.text : step.command))];
    expect(words.join(' ')).not.toMatch(/bootloader|bluetooth|studio/i);
  });

  test('can be typed in its layout', () => {
    if (exercise.kind !== 'text') {
      return;
    }
    for (const character of exercise.expected) {
      const chords = chordsForCharacter(keyboard, character, exercise.layout ?? 'us');
      expect(chords.length, `chords for ${JSON.stringify(character)}`).toBeGreaterThan(0);
    }
  });

  test('starts from a text that is not yet right, with the cursor inside it', () => {
    if (exercise.kind === 'text' && exercise.start !== undefined) {
      expect(exercise.start).not.toBe(exercise.expected);
      expect(exercise.cursor ?? 0).toBeLessThanOrEqual(exercise.start.length);
    }
    if (exercise.kind === 'vim') {
      const { line, column } = exercise.cursor ?? { line: 1, column: 1 };
      const startLine = exercise.start.split('\n')[line - 1];
      expect(startLine, `line ${line}`).toBeDefined();
      expect(column).toBeLessThanOrEqual(Math.max(1, startLine?.length ?? 0));
      if ((exercise.finish ?? 'normal') === 'normal') {
        expect(exercise.start).not.toBe(exercise.expected);
      }
    }
  });

  test('names its source when it is a shortcut of another program', () => {
    const isShortcut =
      (exercise.kind === 'keys' && exercise.canBeTaken === true) ||
      (exercise.kind === 'self-check' && exercise.chord !== undefined);
    if (isShortcut) {
      expect(exercise.sources ?? []).not.toEqual([]);
    }
    for (const source of exercise.sources ?? []) {
      expect(source).toMatch(/^https:\/\//);
    }
  });
});
