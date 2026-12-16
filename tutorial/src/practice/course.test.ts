import { describe, expect, test } from 'vitest';
import type { Lesson, Track } from '../lessons/types.ts';
import { EMPTY_PROGRESS } from '../progress/progress.ts';
import { isLessonFinished, isLessonOpen, passExercise } from './course.ts';

function lesson(id: string, track: Track, needs: string | null, exerciseIds = [`${id}-1`]): Lesson {
  const exercises = exerciseIds.map((exerciseId) => ({
    id: exerciseId,
    kind: 'self-check' as const,
    ask: '',
    place: '',
  }));
  return { id, track, needs, title: id, outcome: '', parts: [{ heading: '', text: [], exercises }] };
}

const mainLessons = Array.from({ length: 9 }, (_, index) =>
  lesson(`main-${index + 1}`, 'main', index === 0 ? null : `main-${index}`),
);
const lessons = [
  ...mainLessons,
  lesson('vim-1', 'vim', 'main-9'),
  lesson('vim-2', 'vim', 'vim-1'),
  lesson('writing-1', 'writing', 'main-9'),
];

function openAfter(...finishedLessons: string[]) {
  const progress = { ...EMPTY_PROGRESS, finishedLessons };
  return lessons.filter((each) => isLessonOpen(each, progress)).map((each) => each.id);
}

describe('isLessonOpen', () => {
  test('opens only the first lesson at the start', () => {
    expect(openAfter()).toEqual(['main-1']);
  });

  test('opens a lesson when the one it needs is finished', () => {
    expect(openAfter('main-1')).toEqual(['main-1', 'main-2']);
  });

  test('opens Vim and writing together after lesson 9, and neither waits for the other', () => {
    const allNine = mainLessons.map((each) => each.id);
    expect(openAfter(...allNine.slice(0, 8))).toEqual(allNine);
    expect(openAfter(...allNine)).toEqual([...allNine, 'vim-1', 'writing-1']);
    expect(openAfter(...allNine, 'vim-1')).toEqual([...allNine, 'vim-1', 'vim-2', 'writing-1']);
  });

  test('keeps a finished lesson open when it comes to need a new one', () => {
    expect(openAfter('main-3')).toContain('main-3');
  });
});

describe('a Mac version with exercises of its own', () => {
  const windows = lesson('keys', 'main', null, ['shared', 'ctrl']);
  const mac: Lesson = { ...lesson('keys', 'main', null, ['shared', 'cmd']), finishedApart: true };
  const next = lesson('next', 'main', 'keys');

  function passAll(exerciseIds: string[]) {
    return exerciseIds.reduce(
      (progress, id) => passExercise(progress, [windows, mac], id, 'page'),
      EMPTY_PROGRESS,
    );
  }

  test('is finished apart from the Windows version, on either side', () => {
    const onMac = passAll(['shared', 'cmd']);
    expect(onMac.finishedLessons).toEqual(['mac-keys']);
    expect([isLessonFinished(mac, onMac), isLessonFinished(windows, onMac)]).toEqual([true, false]);

    const onWindows = passAll(['shared', 'ctrl']);
    expect(onWindows.finishedLessons).toEqual(['keys']);
    expect([isLessonFinished(mac, onWindows), isLessonFinished(windows, onWindows)]).toEqual([
      false,
      true,
    ]);
  });

  test('finishes the other version too when the last exercise left there is a shared one', () => {
    const onWindows = passAll(['ctrl', 'shared']);
    expect(isLessonFinished(windows, onWindows)).toBe(true);
    expect(isLessonFinished(mac, onWindows)).toBe(false);
    expect(passAll(['ctrl', 'cmd', 'shared']).finishedLessons).toEqual(['keys', 'mac-keys']);
  });

  test('opens the next lesson just as the Windows version does', () => {
    expect(isLessonOpen(next, EMPTY_PROGRESS)).toBe(false);
    expect(isLessonOpen(next, passAll(['shared', 'cmd']))).toBe(true);
    expect(isLessonOpen(next, passAll(['shared', 'ctrl']))).toBe(true);
  });
});

describe('passExercise', () => {
  const two = lesson('two', 'main', null, ['a', 'b']);

  test('finishes a lesson with its last exercise, in any order', () => {
    const first = passExercise(EMPTY_PROGRESS, [two], 'b', 'self');
    expect(first).toEqual({ ...EMPTY_PROGRESS, passedExercises: { b: 'self' } });
    expect(passExercise(first, [two], 'a', 'page')).toEqual({
      ...EMPTY_PROGRESS,
      passedExercises: { b: 'self', a: 'page' },
      finishedLessons: ['two'],
    });
  });

  test('keeps the better of two passes', () => {
    const seen = passExercise(EMPTY_PROGRESS, [two], 'a', 'page');
    expect(passExercise(seen, [two], 'a', 'self')).toEqual(seen);
    const confirmed = passExercise(EMPTY_PROGRESS, [two], 'a', 'self');
    expect(passExercise(confirmed, [two], 'a', 'page')).toEqual(seen);
  });

  test('keeps a finished lesson finished, once, when it gets a new exercise', () => {
    const done = { ...EMPTY_PROGRESS, finishedLessons: ['two'] };
    expect(passExercise(done, [two], 'a', 'page').finishedLessons).toEqual(['two']);
    const all = passExercise(passExercise(done, [two], 'a', 'page'), [two], 'b', 'page');
    expect(all.finishedLessons).toEqual(['two']);
  });
});
