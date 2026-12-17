import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import type { VimExercise } from '../src/lessons/types.ts';
import { splitKeys } from '../src/lessons/vim/notation.ts';
import {
  lessonExercises,
  lessons,
  lessonsBefore,
  progress,
  startWith,
  storedProgress,
} from './qa-support.ts';

/** Presses the stored solution of every Vim exercise in the page's own editor. */

/** Playwright's names for the keys that Vim writes in angle brackets. */
const PRESSES: Record<string, string> = {
  '<Esc>': 'Escape',
  '<CR>': 'Enter',
  '<Up>': 'ArrowUp',
  '<Down>': 'ArrowDown',
  '<Left>': 'ArrowLeft',
  '<Right>': 'ArrowRight',
};

function pressFor(key: string): string {
  return PRESSES[key] ?? key.replace(/^<C-(.)>$/, 'Control+$1');
}

async function passedExercises(page: Page): Promise<string[]> {
  return Object.keys((await storedProgress(page))?.passedExercises ?? {});
}

for (const lesson of lessons.filter(({ track }) => track === 'vim')) {
  const exercises = lessonExercises(lesson).filter(
    (exercise): exercise is VimExercise => exercise.kind === 'vim',
  );

  test.describe(lesson.title, () => {
    for (const exercise of exercises) {
      test(`${exercise.id} passes with its last key and not before`, async ({ page }) => {
        await startWith(page, progress([], lessonsBefore(lesson), exercise.id));
        await page.goto(`/#/${lesson.id}`);
        await expect(page.getByRole('heading', { name: exercise.ask, exact: true })).toBeVisible();
        await expect(page.getByRole('textbox', { name: 'Your text' })).toBeFocused();

        const presses = exercise.solution.flatMap(splitKeys).map(pressFor);
        const last = presses.pop()!;
        for (const press of presses) {
          await page.keyboard.press(press);
        }
        expect(await passedExercises(page)).not.toContain(exercise.id);
        await page.keyboard.press(last);
        await expect.poll(() => passedExercises(page)).toContain(exercise.id);
      });
    }
  });
}
