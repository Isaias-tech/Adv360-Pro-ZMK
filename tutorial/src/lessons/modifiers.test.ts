import { describe, expect, test } from 'vitest';
import { matchingKeys } from '../keyboard/index.ts';
import { judge, startExercise } from '../practice/index.ts';
import type { PracticeInput } from '../practice/index.ts';
import { modifiers } from './modifiers.ts';
import { lessonExercises } from './types.ts';
import type { Lesson } from './types.ts';

const onWindows = modifiers('windows');
const onMac = modifiers('mac');

function allWords(lesson: Lesson): string {
  return JSON.stringify([
    lesson.title,
    lesson.outcome,
    lesson.parts.map(({ heading, text, exercises }) => [
      heading,
      text.flat().filter((inline) => typeof inline === 'string'),
      exercises.map((exercise) => [
        exercise.ask,
        exercise.note,
        exercise.kind === 'text' ? exercise.hint : '',
        exercise.kind === 'self-check' ? [exercise.place, exercise.effect] : '',
      ]),
    ]),
  ]);
}

describe('the Windows version', () => {
  test('keeps the ids that are in the saved progress', () => {
    expect(lessonExercises(onWindows).map(({ id }) => id)).toEqual([
      'find-mods',
      'find-win',
      'shift-sides',
      'ctrl-right',
      'ctrl-left',
      'ctrl-one-hand',
      'alt',
      'ctrl-alt',
      'ctrl-shift',
      'copy-line',
      'alt-tab',
      'mods-memory',
    ]);
  });
});

describe('the Mac version', () => {
  test('names no key and no program of Windows', () => {
    expect(allWords(onMac)).not.toMatch(/\b(Win|Windows|Ctrl|Alt|Start|Git Bash|Notepad|taskbar)\b/);
  });

  test('never asks for a Cmd by its side, as the keyboard has only one', () => {
    expect(allWords(onMac)).not.toMatch(/(left|right) Cmd/i);
    expect(matchingKeys('LGUI')).toEqual(['LGUI']);
  });

  test('passes copy with Cmd and not with Control', () => {
    const copying = lessonExercises(onMac).find(({ id }) => id === 'mac-cmd-left')!;
    const selectAll: PracticeInput = { type: 'press', code: 'KeyA', held: ['MetaLeft'] };
    const afterFirst = judge(copying, startExercise(copying), selectAll);
    const copy = (held: string) =>
      judge(copying, afterFirst, { type: 'press', code: 'KeyC', held: [held] });
    expect(copy('MetaLeft')).toMatchObject({ status: 'waiting', done: 2 });
    expect(copy('ControlRight').status).toBe('wrong');
  });

  test('can be passed when macOS or Chrome takes the keys', () => {
    const withCmd = lessonExercises(onMac).filter(
      (exercise) =>
        exercise.kind === 'keys' && exercise.steps.some(({ held = [] }) => held.includes('LGUI')),
    );
    expect(withCmd.length).toBeGreaterThan(0);
    for (const exercise of withCmd) {
      expect(judge(exercise, startExercise(exercise), { type: 'confirm' }).status, exercise.id).toBe(
        'passed',
      );
    }
  });
});
