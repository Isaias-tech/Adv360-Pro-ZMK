import { expect, test } from 'vitest';
import { judge, pageCanSee, startExercise } from '../practice/index.ts';
import { shortcuts } from './shortcuts.ts';
import { lessonExercises } from './types.ts';

test.each([
  ['layers-group', 'KeyG', ['ControlLeft']],
  ['layers-deselect', 'KeyD', ['ControlLeft']],
  ['figma-duplicate', 'KeyD', ['ControlLeft']],
  ['figma-duplicate', 'KeyD', ['ControlRight']],
  ['figma-auto-layout', 'KeyA', ['ShiftLeft']],
])('%s passes with %s and %j, as the other hand is on the mouse', (id, code, held) => {
  const exercise = lessonExercises(shortcuts('windows')).find((each) => each.id === id)!;
  expect(judge(exercise, startExercise(exercise), { type: 'press', code, held }).status).toBe('passed');
});

test('on a Mac only the programs that are used there are shown', () => {
  expect(shortcuts('mac').parts.map(({ heading }) => heading)).toEqual([
    'The same everywhere',
    'JetBrains editors',
    'Figma',
    'macOS',
    'Browser',
    'From memory',
  ]);
});

test.each(['mac-close-window', 'mac-quit', 'mac-lock', 'mac-browser-close-tab'])(
  '%s is never to be pressed on the page, also with the keyboard locked',
  (id) => {
    const exercise = lessonExercises(shortcuts('mac')).find((each) => each.id === id)!;
    expect(pageCanSee(exercise, true)).toBe(false);
  },
);
