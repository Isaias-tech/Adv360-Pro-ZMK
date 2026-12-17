import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { KEYS } from '../src/keyboard/keys.ts';
import { lessonsFor } from '../src/lessons/index.ts';
import { lessonExercises } from '../src/lessons/types.ts';
import type { Exercise, Lesson } from '../src/lessons/types.ts';
import type { Chord, Modifier } from '../src/keyboard/chord.ts';

/** The page tests run as Windows on every computer: see `playwright.config.ts`. */
const lessons = lessonsFor('windows');

export const PROGRESS_KEY = 'advantage-360-tutorial';

/** The lessons the page can open without the mouse lesson's canvas: the walk starts after lesson 8. */
export const WALKED_IDS = [
  'columns',
  'thumbs',
  'modifiers',
  'moved-keys',
  'layers',
  'code-symbols',
  'editing',
  'shortcuts',
  'english',
  'spanish',
] as const;

export function lessonById(id: string): Lesson {
  const lesson = lessons.find((candidate) => candidate.id === id);
  if (!lesson) {
    throw new Error(`No lesson ${id}`);
  }
  return lesson;
}

/** The lessons that must be finished before this one opens, nearest last. */
export function lessonsBefore(lesson: Lesson): string[] {
  const chain: string[] = [];
  let needed = lesson.needs;
  while (needed) {
    chain.unshift(needed);
    needed = lessonById(needed).needs;
  }
  return chain;
}

export function lessonNumberInTrack(lesson: Lesson): number {
  return lessons.filter(({ track }) => track === lesson.track).indexOf(lesson) + 1;
}

export function progress(passed: string[], finished: string[], last: string | null = null) {
  return JSON.stringify({
    version: 1,
    passedExercises: Object.fromEntries(passed.map((id) => [id, 'page'])),
    finishedLessons: finished,
    lastExercise: last,
  });
}

/** Sets the stored progress once, so that a reload in the test keeps what the page saved. */
export async function startWith(page: Page, stored: string) {
  await page.goto('/');
  await page.evaluate(([key, value]) => localStorage.setItem(key!, value!), [PROGRESS_KEY, stored]);
  await page.reload();
}

/** Waits until the exercise has the keyboard. */
export async function goToLesson(page: Page, id: string) {
  await page.goto(`/#/${id}`);
  await expect(page.locator('[role="application"], textarea, main button').first()).toBeFocused();
}

export async function storedProgress(page: Page) {
  return page.evaluate((key) => {
    const text = localStorage.getItem(key);
    return text === null ? null : (JSON.parse(text) as {
      passedExercises: Record<string, string>;
      finishedLessons: string[];
      lastExercise: string | null;
    });
  }, PROGRESS_KEY);
}

function modifierCode(held: Modifier): string {
  switch (held) {
    case 'CTRL':
      return KEYS.LCTRL.code;
    case 'SHIFT':
      return KEYS.LSHFT.code;
    default:
      return KEYS[held].code;
  }
}

/** Holds the modifiers, presses the key, lets go: what a person does for one chord. */
export async function pressChord(page: Page, chord: Chord) {
  const held = (chord.held ?? []).map(modifierCode);
  for (const code of held) {
    await page.keyboard.down(code);
  }
  await page.keyboard.press(KEYS[chord.key].code);
  for (const code of held.reverse()) {
    await page.keyboard.up(code);
  }
}

export function exerciseId(exercise: Exercise): string {
  return exercise.id;
}

export { lessonExercises, lessons };
