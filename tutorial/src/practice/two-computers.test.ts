import { describe, expect, test } from 'vitest';
import { COMPUTERS } from '../computer/computer.ts';
import type { Computer } from '../computer/computer.ts';
import { lessonVersions, lessonsFor } from '../lessons/index.ts';
import { lessonExercises } from '../lessons/types.ts';
import type { Lesson } from '../lessons/types.ts';
import { EMPTY_PROGRESS } from '../progress/progress.ts';
import type { Progress } from '../progress/progress.ts';
import { lessonStatus } from '../screen/course.ts';
import { isLessonFinished, passExercise } from './course.ts';

/** The real lessons of both computers, with the progress that one browser keeps for both. */

const ids = (lesson: Lesson) => lessonExercises(lesson).map(({ id }) => id);

function passAll(progress: Progress, lesson: Lesson): Progress {
  return ids(lesson).reduce(
    (current, id) => passExercise(current, lessonVersions(lesson.id), id, 'page'),
    progress,
  );
}

const windowsIds = new Set(lessonsFor('windows').flatMap(ids));
const macOnly = lessonsFor('mac').filter((lesson) => lesson.finishedApart);

test('there are Mac lessons with exercises of their own, or these tests prove nothing', () => {
  expect(macOnly.length).toBeGreaterThan(5);
});

test('an exercise id that only the Mac has starts with "mac-", and Windows never uses that start', () => {
  for (const id of lessonsFor('mac').flatMap(ids)) {
    if (!windowsIds.has(id)) {
      expect(id, id).toMatch(/^mac-/);
    }
  }
  for (const id of windowsIds) {
    expect(id.startsWith('mac-'), id).toBe(false);
  }
});

test('no lesson has an id that starts with "mac-", which the list of finished lessons uses for a Mac version', () => {
  for (const { id } of lessonsFor('windows')) {
    expect(id.startsWith('mac-')).toBe(false);
  }
});

describe.each(macOnly.map((lesson) => [lesson.id, lesson] as const))('%s', (id) => {
  const windows = lessonsFor('windows').find((lesson) => lesson.id === id)!;
  const mac = lessonsFor('mac').find((lesson) => lesson.id === id)!;

  test('passed on Windows only, it is still open on the Mac, and the other way round', () => {
    const onWindows = passAll(EMPTY_PROGRESS, windows);
    expect(isLessonFinished(windows, onWindows)).toBe(true);
    expect(isLessonFinished(mac, onWindows)).toBe(false);

    const onMac = passAll(EMPTY_PROGRESS, mac);
    expect(isLessonFinished(mac, onMac)).toBe(true);
    expect(isLessonFinished(windows, onMac)).toBe(false);
  });

  test('passed on both, it is finished on both, each once', () => {
    const both = passAll(passAll(EMPTY_PROGRESS, windows), mac);
    expect(both.finishedLessons.filter((name) => name === id)).toHaveLength(1);
    expect(both.finishedLessons.filter((name) => name === `mac-${id}`)).toHaveLength(1);
  });

  test('the Mac version opens the lesson after it, as the Windows one does', () => {
    const next = lessonsFor('mac').find((lesson) => lesson.needs === id);
    if (!next) {
      return;
    }
    const onMac = passAll(EMPTY_PROGRESS, mac);
    const onWindows = passAll(EMPTY_PROGRESS, windows);
    for (const computer of COMPUTERS) {
      const after = lessonsFor(computer).find((lesson) => lesson.id === next.id)!;
      expect(lessonStatus(after, onMac), `${computer} after Mac`).not.toBe('locked');
      expect(lessonStatus(after, onWindows), `${computer} after Windows`).not.toBe('locked');
    }
  });
});

test('a lesson that is the same on both is finished once, whichever computer passes it', () => {
  for (const lesson of lessonsFor('mac').filter(({ finishedApart }) => !finishedApart)) {
    const done = passAll(EMPTY_PROGRESS, lesson);
    expect(done.finishedLessons, lesson.id).toEqual([lesson.id]);
  }
});

describe('a record saved before there were two computers', () => {
  const windows = lessonsFor('windows');
  const record: Progress = {
    passedExercises: Object.fromEntries(windows.flatMap(ids).map((id) => [id, 'page'] as const)),
    finishedLessons: windows.map(({ id }) => id),
    lastExercise: 'spanish-a',
  };

  test.each(windows.map((lesson) => [lesson.id, lesson] as const))(
    'still shows %s as done on Windows',
    (_, lesson) => {
      expect(lessonStatus(lesson, record)).toBe('done');
    },
  );

  test('opens every lesson on the Mac, and finishes only those whose exercises are the same', () => {
    for (const lesson of lessonsFor('mac')) {
      const sameExercises = ids(lesson).every((id) => windowsIds.has(id));
      expect(lessonStatus(lesson, record), lesson.id).toBe(sameExercises ? 'done' : 'open');
    }
  });

  test('a lesson that differs counts only its own exercises as passed', () => {
    const mac = lessonsFor('mac').find((lesson) => lesson.id === 'modifiers')!;
    const shared = ids(mac).filter((id) => windowsIds.has(id));
    expect(shared.length).toBeGreaterThan(0);
    expect(shared.length).toBeLessThan(ids(mac).length);
  });

  test('passing the Mac exercises one by one finishes the Mac lesson with the last, and not before', () => {
    const modifiers = lessonsFor('mac').find((lesson) => lesson.id === 'modifiers')!;
    const left = ids(modifiers).filter((id) => !(id in record.passedExercises));
    let current = record;
    left.forEach((id, index) => {
      expect(isLessonFinished(modifiers, current), `before ${id}`).toBe(false);
      current = passExercise(current, lessonVersions('modifiers'), id, 'page');
      expect(isLessonFinished(modifiers, current), `after ${id}`).toBe(index === left.length - 1);
    });
  });
});

describe.each<Computer>(COMPUTERS)('on %s from a first visit', (computer) => {
  test('only the first lesson is open', () => {
    const open = lessonsFor(computer).filter((lesson) => lessonStatus(lesson, EMPTY_PROGRESS) !== 'locked');
    expect(open.map(({ id }) => id)).toEqual(['columns']);
  });
});
