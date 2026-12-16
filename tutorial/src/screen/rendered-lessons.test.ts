import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { COMPUTERS } from '../computer/computer.ts';
import type { Computer } from '../computer/computer.ts';
import { lessonsFor } from '../lessons/index.ts';
import { lessonExercises } from '../lessons/types.ts';
import type { Lesson } from '../lessons/types.ts';
import { lessonStatus } from './course.ts';
import { LessonScreen } from './LessonScreen.tsx';
import { LessonsScreen } from './LessonsScreen.tsx';
import { ComputerContext } from './useComputer.ts';
import type { FullScreen } from './useFullScreen.ts';
import type { ProgressControl } from './useProgress.ts';
import type { Progress } from '../progress/progress.ts';

/**
 * The page as the owner reads it, drawn once without a browser: every exercise of every lesson, on
 * each computer, as the words and the keys the page shows. What these cannot show is how it behaves.
 */

beforeAll(() => {
  vi.stubGlobal('window', { matchMedia: () => ({ matches: true }), localStorage: undefined });
  vi.stubGlobal('navigator', { platform: 'MacIntel' });
});

const fullScreen: FullScreen = { status: 'off', isOn: false, toggle: () => undefined };

function control(progress: Progress): ProgressControl {
  return {
    progress,
    unreadableKey: null,
    dismissUnreadable: () => undefined,
    canSave: true,
    pass: () => undefined,
    open: () => undefined,
  };
}

function inContext(computer: Computer, child: ReturnType<typeof createElement>) {
  const value = { computer, chooseComputer: () => undefined };
  return createElement(ComputerContext, { value }, child);
}

/** The words on the page, without markup and with the attributes that a screen reader reads. */
function readableWords(html: string): string {
  const labels = [...html.matchAll(/(?:aria-label|aria-valuetext|title|alt)="([^"]*)"/g)].map(
    (match) => match[1],
  );
  const text = html.replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]*>/g, ' ');
  return `${text} ${labels.join(' ')}`.replaceAll('&#x27;', "'").replaceAll('&quot;', '"');
}

/** The page with this exercise open: everything before it is passed, as it is when someone gets there. */
function pageAt(computer: Computer, lesson: Lesson, index: number): string {
  const exercises = lessonExercises(lesson);
  const before = exercises.slice(0, index).map(({ id }) => [id, 'page'] as const);
  const progress: Progress = {
    passedExercises: Object.fromEntries(before),
    finishedLessons: lessonsFor(computer)
      .slice(0, lessonsFor(computer).indexOf(lesson))
      .map(({ id }) => id),
    lastExercise: exercises[index]!.id,
  };
  const screen = createElement(LessonScreen, { lesson, progress: control(progress), fullScreen });
  return readableWords(renderToString(inContext(computer, screen)));
}

const ofWindows = /\b(Win|Windows|Git Bash|Notepad|File Explorer|taskbar|Alt)\b/;
const ofMac = /\b(Cmd|Option|macOS|Terminal|TextEdit|Finder|Spotlight|Control)\b/;

/** The two lessons where the other computer is named on purpose, and the Vim windows. */
const COMPARED = /Windows and tab pages/g;

describe.each(COMPUTERS)('%s: every exercise as it is drawn', (computer) => {
  const lessons = lessonsFor(computer);

  test.each(lessons.map((lesson) => [lesson.id, lesson] as const))(
    '%s names nothing of the other computer',
    (_, lesson) => {
      const wrong: string[] = [];
      for (const [index, exercise] of lessonExercises(lesson).entries()) {
        const words = pageAt(computer, lesson, index).replace(COMPARED, '');
        expect(words, `${exercise.id} is drawn`).toContain(exercise.ask.slice(0, 15));
        const stray = (computer === 'mac' ? ofWindows : ofMac).exec(words);
        if (stray) {
          const around = words.slice(Math.max(0, stray.index - 50), stray.index + 50);
          wrong.push(`${exercise.id}: "${stray[0]}" in "${around.replace(/\s+/g, ' ')}"`);
        }
      }
      expect(wrong).toEqual([]);
    },
  );
});

describe('the check itself', () => {
  test('sees the other computer when a page names it', () => {
    const modifiers = lessonsFor('windows').find(({ id }) => id === 'modifiers')!;
    const words = pageAt('windows', modifiers, 1);
    expect(words).toMatch(ofWindows);
    expect(words).not.toMatch(ofMac);
    const onMac = pageAt('mac', lessonsFor('mac').find(({ id }) => id === 'modifiers')!, 1);
    expect(onMac).toMatch(ofMac);
    expect(onMac).toMatch(/\bCmd\b/);
  });
});

describe('the list of lessons', () => {
  function listFor(computer: Computer, progress: Progress): string {
    const screen = createElement(LessonsScreen, {
      progress: control(progress),
      fullScreen,
      lockedLesson: null,
    });
    return renderToString(inContext(computer, screen));
  }

  const empty: Progress = { passedExercises: {}, finishedLessons: [], lastExercise: null };

  test.each(COMPUTERS)('has the switch, with %s chosen', (computer) => {
    const html = listFor(computer, empty);
    expect(html).toMatch(/<legend[^>]*>Computer<\/legend>/);
    const checked = [...html.matchAll(/<input[^>]*>/g)].filter((input) => /checked/.test(input[0]));
    expect(checked).toHaveLength(1);
    expect(checked[0]![0]).toMatch(computer === 'mac' ? /value="?on"?|name="computer"/ : /name="computer"/);
  });

  test('on a Mac names no Windows lesson', () => {
    const withoutSwitch = listFor('mac', empty).replace(/<fieldset[\s\S]*?<\/fieldset>/, '');
    expect(readableWords(withoutSwitch)).not.toMatch(/\b(Win|Windows|Alt)\b/);
  });

  test('on Windows keeps the titles it had', () => {
    const words = readableWords(listFor('windows', empty));
    expect(words).toContain('Ctrl, Alt, Shift and Win');
    expect(words).not.toContain('Cmd');
  });

  test('a full Windows record leaves the Windows list all done, and the Mac list open where it differs', () => {
    const windows = lessonsFor('windows');
    const record: Progress = {
      passedExercises: Object.fromEntries(
        windows.flatMap(lessonExercises).map(({ id }) => [id, 'page'] as const),
      ),
      finishedLessons: windows.map(({ id }) => id),
      lastExercise: null,
    };
    expect(windows.map((lesson) => lessonStatus(lesson, record))).toEqual(windows.map(() => 'done'));
    const onMac = lessonsFor('mac').map((lesson) => [lesson.id, lessonStatus(lesson, record)]);
    for (const [id, status] of onMac) {
      const lesson = lessonsFor('mac').find((each) => each.id === id)!;
      expect(status, id).toBe(lesson.finishedApart ? 'open' : 'done');
    }
  });
});
