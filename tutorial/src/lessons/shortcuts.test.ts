import { expect, test } from 'vitest';
import { judge, startExercise } from '../practice/index.ts';
import { shortcuts } from './shortcuts.ts';
import { lessonExercises } from './types.ts';

test.each([
  ['layers-group', 'KeyG', ['ControlLeft']],
  ['layers-deselect', 'KeyD', ['ControlLeft']],
  ['figma-duplicate', 'KeyD', ['ControlLeft']],
  ['figma-duplicate', 'KeyD', ['ControlRight']],
  ['figma-auto-layout', 'KeyA', ['ShiftLeft']],
])('%s passes with %s and %j, as the other hand is on the mouse', (id, code, held) => {
  const exercise = lessonExercises(shortcuts).find((each) => each.id === id)!;
  expect(judge(exercise, startExercise(exercise), { type: 'press', code, held }).status).toBe('passed');
});
