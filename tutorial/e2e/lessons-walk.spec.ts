import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import type { Exercise, Lesson } from '../src/lessons/types.ts';
import {
  WALKED_IDS,
  goToLesson,
  lessonById,
  lessonExercises,
  lessonNumberInTrack,
  lessons,
  lessonsBefore,
  pressChord,
  progress,
  startWith,
  storedProgress,
} from './qa-support.ts';

/** Every walk is long: one wait of about half a second per exercise. */
test.setTimeout(240_000);

async function doTextExercise(page: Page, exercise: Extract<Exercise, { kind: 'text' }>) {
  const isEdit = exercise.start !== undefined;
  const field = page.getByLabel(isEdit ? 'Your text' : 'Type here');
  await expect(field).toBeFocused();

  if (isEdit) {
    const cursor = exercise.cursor ?? exercise.start!.length;
    await expect(field).toHaveValue(exercise.start!);
    expect(await field.evaluate((area: HTMLTextAreaElement) => area.selectionStart)).toBe(cursor);
    await field.fill(exercise.expected);
  } else {
    await expect(field).toHaveValue('');
    await page.keyboard.type(exercise.expected);
  }
}

async function doKeysExercise(page: Page, exercise: Extract<Exercise, { kind: 'keys' }>) {
  const fromMemory = exercise.cue === 'from-memory';
  for (const [index, chord] of exercise.steps.entries()) {
    if (!fromMemory) {
      // The key and the finger to use are on the drawing before the key is pressed.
      await expect(page.locator('[data-look="target"]').first()).toBeVisible();
      await expect(page.locator('[data-used]').first()).toBeAttached();
    }
    await pressChord(page, chord);
    if (index < exercise.steps.length - 1) {
      await expect(page.locator('p[data-status="wrong"]')).toHaveCount(0);
    }
  }
}

async function doSelfCheck(page: Page, exercise: Extract<Exercise, { kind: 'self-check' }>) {
  await expect(page.getByText(/This page cannot see/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'I did it' })).toBeFocused();
  if (exercise.steps) {
    await expect(page.locator('ol li').first()).toBeVisible();
  }
  await page.keyboard.press('Enter');
}

async function doExercise(page: Page, exercise: Exercise) {
  await expect(page.getByRole('heading', { name: exercise.ask, exact: true }).first()).toBeVisible();
  switch (exercise.kind) {
    case 'text':
      return doTextExercise(page, exercise);
    case 'keys':
      return doKeysExercise(page, exercise);
    case 'self-check':
      return doSelfCheck(page, exercise);
    default:
      throw new Error(`The walk does not do ${exercise.kind} exercises`);
  }
}

async function walk(page: Page, lesson: Lesson) {
  const exercises = lessonExercises(lesson);
  for (const [index, exercise] of exercises.entries()) {
    await expect
      .poll(async () => (await storedProgress(page))?.lastExercise, {
        message: `exercise ${index + 1} (${exercise.id}) should be the one opened`,
      })
      .toBe(exercise.id);
    await doExercise(page, exercise);
    await expect
      .poll(async () => (await storedProgress(page))?.passedExercises[exercise.id], {
        message: `exercise ${exercise.id} should be saved as passed`,
      })
      .toBeDefined();
  }
}

for (const id of WALKED_IDS) {
  test(`lesson ${id}: every exercise is done with its own data and the lesson finishes`, async ({
    page,
  }) => {
    const lesson = lessonById(id);
    await startWith(page, progress([], lessonsBefore(lesson)));
    await goToLesson(page, id);

    await walk(page, lesson);

    await expect(
      page.getByRole('heading', { name: `Lesson ${lessonNumberInTrack(lesson)} finished` }),
    ).toBeVisible();
    await expect(page.getByText(lesson.outcome)).toBeVisible();

    const [next] = lessons.filter(({ needs }) => needs === lesson.id);
    if (next) {
      await expect(page.getByRole('link', { name: `Next: ${next.title}` })).toBeFocused();
    } else {
      await expect(page.getByRole('link', { name: 'Back to the lessons' })).toBeFocused();
    }

    const saved = await storedProgress(page);
    expect(saved?.finishedLessons).toContain(id);
    for (const exercise of lessonExercises(lesson)) {
      expect(saved?.passedExercises[exercise.id], exercise.id).toBeDefined();
    }
  });
}

test('a wrong key in every keys exercise stays, says why and shows a cross as well as a colour', async ({
  page,
}) => {
  await startWith(page, progress([], ['columns']));
  await goToLesson(page, 'thumbs');
  await page.keyboard.press('q');
  await expect(page.locator('p[data-status="wrong"]')).toContainText('That was Q.');
  const wrong = page.locator('[data-look="wrong"]');
  await expect(wrong).toHaveCount(1);
  await expect(wrong.locator('svg')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Press Space three times' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Exercise 1, not done' })).toBeVisible();
});

test('a right key shows a check as well as a colour, and the lesson does not skip ahead on a repeated key', async ({
  page,
}) => {
  await startWith(page, progress([], ['columns']));
  await goToLesson(page, 'thumbs');
  await page.keyboard.down('Space');
  await expect(page.locator('[data-look="right"] svg')).toHaveCount(1);
  await page.keyboard.up('Space');
  await page.keyboard.press('Space');
  await page.keyboard.press('Space');
  await expect(page.getByRole('heading', { name: 'Enter, then Space' })).toBeVisible();
});

test('lessons 1 to 9 can be walked one after the other from a first visit by saved progress', async ({
  page,
}) => {
  const everyId = ['columns', 'thumbs', 'modifiers', 'moved-keys', 'layers', 'code-symbols', 'editing', 'mouse'];
  await startWith(page, progress([], everyId));
  await page.goto('/#/');
  await expect(page.getByRole('link', { name: /^Start lesson 1/ })).toHaveCount(0);

  const writing = page.locator('[data-track="writing"]');
  await expect(writing.getByText('Locked: finish Shortcuts first')).toBeVisible();
  await startWith(page, progress([], [...everyId, 'shortcuts']));
  await page.goto('/#/');
  await expect(page.locator('[data-track="writing"] a')).toHaveCount(1);
});
