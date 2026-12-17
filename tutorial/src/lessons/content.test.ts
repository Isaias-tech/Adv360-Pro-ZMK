import { describe, expect, test } from 'vitest';
import { COMPUTERS } from '../computer/computer.ts';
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
import { lessonsFor } from './index.ts';
import { lessonExercises } from './types.ts';
import type { Exercise, Lesson, Statement, TextExercise } from './types.ts';

/** These run over every lesson of both computers, so a new lesson needs no new test here. */

const lessonRows = COMPUTERS.flatMap((computer) =>
  lessonsFor(computer).map((lesson) => ({ computer, id: lesson.id, lesson })),
);
const partRows = lessonRows.flatMap(({ computer, lesson }) =>
  lesson.parts.map((part) => ({ computer, heading: part.heading, part })),
);
const exerciseRows = lessonRows.flatMap(({ computer, lesson }) =>
  lessonExercises(lesson).map((exercise) => ({ computer, id: exercise.id, exercise })),
);

function exerciseIds(lessons: readonly Lesson[]): string[] {
  return lessons.flatMap(lessonExercises).map(({ id }) => id);
}

function lessonPairs(): [windows: Lesson, mac: Lesson][] {
  const macLessons = lessonsFor('mac');
  return lessonsFor('windows').map((lesson, index) => [lesson, macLessons[index]!]);
}

function exerciseCount(lessons: readonly Lesson[], lessonId: string): number {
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

/** The keys that type the text: the same sign can be on another key in the layout of the other computer. */
function typedChords({ expected, layout = 'us' }: TextExercise): Chord[] {
  return [...expected].flatMap((character) => chordsForCharacter(keyboard, character, layout));
}

/** What an exercise makes the hands do. The words around it are left out. */
function keysAskedFor(exercise: Exercise): unknown {
  switch (exercise.kind) {
    case 'keys':
      return exercise.steps;
    case 'self-check':
      return [exercise.chord, exercise.binding];
    case 'mouse':
      return [exercise.held, exercise.action];
    case 'text':
      return [exercise.start, exercise.expected, exercise.hint, exercise.solution, typedChords(exercise)];
    case 'vim':
      return [exercise.start, exercise.expected, exercise.solution];
  }
}

test('both computers have the same lessons, in the same order', () => {
  for (const [windows, mac] of lessonPairs()) {
    expect([mac.id, mac.track, mac.needs]).toEqual([windows.id, windows.track, windows.needs]);
  }
});

test('an exercise with one id on both computers asks for the same keys, or it needs its own id', () => {
  const onWindows = new Map(
    lessonsFor('windows').flatMap(lessonExercises).map((exercise) => [exercise.id, exercise]),
  );
  for (const exercise of lessonsFor('mac').flatMap(lessonExercises)) {
    const same = onWindows.get(exercise.id);
    if (same) {
      expect(keysAskedFor(exercise), exercise.id).toEqual(keysAskedFor(same));
    }
  }
});

test('a Mac version is finished apart exactly when its exercises are not the Windows ones', () => {
  for (const [windows, mac] of lessonPairs()) {
    const isSame = exerciseIds([mac]).join() === exerciseIds([windows]).join();
    expect(mac.finishedApart ?? false, mac.id).toBe(!isSame);
    expect(windows.finishedApart ?? false, windows.id).toBe(false);
  }
});

/** Everything the owner reads in an exercise, without code, commands and the texts to type. */
function wordsOfExercise(exercise: Exercise): string[] {
  const { ask, note = '' } = exercise;
  switch (exercise.kind) {
    case 'text':
      return [ask, note, exercise.hint ?? '', exercise.solution ?? ''];
    case 'vim':
      return [ask, note, exercise.hint];
    case 'self-check': {
      const steps = (exercise.steps ?? []).flatMap((step) => ('text' in step ? [step.text] : []));
      return [ask, note, exercise.place, exercise.effect ?? '', ...steps];
    }
    case 'keys':
    case 'mouse':
      return [ask, note];
  }
}

function wordsOfLesson(lesson: Lesson): string[] {
  return [
    lesson.title,
    lesson.outcome,
    ...(lesson.keyTable ?? []).map(({ meaning }) => meaning),
    ...lesson.parts.flatMap(({ heading, text }) => [
      heading,
      ...text.flat().filter((inline) => typeof inline === 'string'),
    ]),
    ...lessonExercises(lesson).flatMap(wordsOfExercise),
  ];
}

test.each(lessonsFor('mac').map((lesson) => [lesson.id, lesson] as const))(
  'mac: %s names no key and no program of Windows',
  (_, lesson) => {
    // The one about the windows that Vim splits the screen into.
    const words = wordsOfLesson(lesson).filter((each) => each !== 'Windows and tab pages');
    const ofWindows =
      /\b(Win|Windows|Ctrl|Alt|Git|Git Bash|Notepad|File Explorer|taskbar|Photoshop|Affinity|VS Code)\b/;
    expect(words.filter((each) => ofWindows.test(each))).toEqual([]);
  },
);

test.each(
  lessonsFor('mac')
    .flatMap(lessonExercises)
    .filter(({ id }) => id.startsWith('mac-'))
    .map((exercise) => [exercise.id, exercise] as const),
)('mac: %s names the page of its shortcut, and can be counted when macOS may take it', (_, exercise) => {
  const namesShortcut =
    exercise.kind !== 'text' || /\b(Cmd|Option|Control)\b/.test(wordsOfExercise(exercise).slice(1).join(' '));
  if (namesShortcut) {
    expect(exercise.sources ?? []).not.toEqual([]);
  }
  if (exercise.kind === 'keys' && exercise.steps.some(({ held = [] }) => held.includes('LGUI'))) {
    expect(exercise.canBeTaken).toBe(true);
  }
});

test.each(COMPUTERS)('%s: lesson ids, and exercise ids over all lessons, are unique', (computer) => {
  const lessons = lessonsFor(computer);
  const lessonIds = lessons.map(({ id }) => id);
  expect(lessonIds).toEqual([...new Set(lessonIds)]);
  expect(exerciseIds(lessons)).toEqual([...new Set(exerciseIds(lessons))]);
});

test.each(COMPUTERS)('%s: the first lesson needs nothing, and every other one a lesson before it', (computer) => {
  const lessons = lessonsFor(computer);
  lessons.forEach((lesson, index) => {
    const before = lessons.slice(0, index).map(({ id }) => id);
    if (index === 0) {
      expect(lesson.needs).toBeNull();
    } else {
      expect(before, lesson.id).toContain(lesson.needs);
    }
  });
});

test.each(COMPUTERS)('%s: the main lessons open one after the other, in the order of the list', (computer) => {
  const main = lessonsFor(computer).filter(({ track }) => track === 'main');
  expect(main.map(({ needs }) => needs)).toEqual([null, ...main.slice(0, -1).map(({ id }) => id)]);
});

test.each(COMPUTERS)('%s: Vim and writing open side by side, after the last main lesson', (computer) => {
  const lessons = lessonsFor(computer);
  const lastMain = lessons.filter(({ track }) => track === 'main').at(-1);
  for (const track of ['vim', 'writing']) {
    const [first] = lessons.filter((lesson) => lesson.track === track);
    if (first) {
      expect(first.needs, first.id).toBe(lastMain?.id);
    }
  }
});

test.each(COMPUTERS)('%s: the home row lesson is shorter than the thumb lesson', (computer) => {
  const lessons = lessonsFor(computer);
  expect(exerciseCount(lessons, 'columns')).toBeLessThan(exerciseCount(lessons, 'thumbs'));
});

describe.each(lessonRows)('$computer: lesson $id', ({ lesson }) => {
  test('has an outcome, and text and exercises in every part', () => {
    expect(lesson.outcome).not.toBe('');
    for (const part of lesson.parts) {
      expect(part.text.length, part.heading).toBeGreaterThan(0);
      expect(part.exercises.length, part.heading).toBeGreaterThan(0);
    }
  });
});

describe.each(partRows)('$computer: the text of "$heading"', ({ part }) => {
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

describe.each(exerciseRows)('$computer: exercise $id', ({ computer, exercise }) => {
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
      const faces = cues.flatMap(({ keys }) => keys).map((key) => keyFace(keyboard, key, layer, computer));
      expect(faces.some((face) => face.neverPress)).toBe(false);
    }
    if (exercise.kind === 'self-check' && exercise.binding) {
      const { layer, cues } = cueBinding(keyboard, exercise.binding);
      const faces = cues.flatMap(({ keys }) => keys).map((key) => keyFace(keyboard, key, layer, computer));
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
