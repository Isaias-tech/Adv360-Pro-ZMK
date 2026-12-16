import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

const PROGRESS_KEY = 'advantage-360-tutorial';

function progress(passed: string[], finished: string[], last: string | null = null) {
  return JSON.stringify({
    version: 1,
    passedExercises: Object.fromEntries(passed.map((id) => [id, 'page'])),
    finishedLessons: finished,
    lastExercise: last,
  });
}

/** Sets the stored progress once, so that a reload in the test keeps what the page saved. */
async function startWith(page: Page, stored: string) {
  await page.goto('/');
  await page.evaluate(([key, value]) => localStorage.setItem(key!, value!), [PROGRESS_KEY, stored]);
  await page.reload();
}

async function openLesson(page: Page, id: string, finished: string[] = []) {
  await startWith(page, progress([], finished));
  await goToLesson(page, id);
}

/** Waits until the exercise has the keyboard. */
async function goToLesson(page: Page, id: string) {
  await page.goto(`/#/${id}`);
  await expect(page.locator('[role="application"], textarea, main button').first()).toBeFocused();
}

async function pressAll(page: Page, keys: string[]) {
  for (const key of keys) {
    await page.keyboard.press(key);
  }
}

function look(page: Page, label: string) {
  return page.locator('[data-look]').filter({ hasText: new RegExp(`^${label}(hold|once)?$`) }).first();
}

test('a first visit explains itself and starts lesson 1 from the keyboard', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('This page asks for a key and waits')).toBeVisible();
  await expect(page.getByRole('link', { name: /^Start lesson 1/ })).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Press each key in turn' })).toBeVisible();
  await expect(page.getByRole('application')).toBeFocused();
});

test('a right key goes on, a wrong key stays and says why', async ({ page }) => {
  await openLesson(page, 'columns');
  await expect(look(page, 'A')).toHaveAttribute('data-look', 'target');

  await page.keyboard.press('a');
  await expect(look(page, 'S')).toHaveAttribute('data-look', 'target');

  await page.keyboard.press('k');
  await expect(page.locator('p[data-status="wrong"]')).toHaveText(
    'That was K. S is under your left ring finger: home row.',
  );
  await expect(look(page, 'K')).toHaveAttribute('data-look', 'wrong');
  await expect(look(page, 'S')).toHaveAttribute('data-look', 'target');

  await pressAll(page, ['s', 'd', 'f', 'j', 'k', 'l', ';']);
  await expect(page.getByRole('heading', { name: 'Stay in the column of D' })).toBeVisible();
});

test('lesson 1 can be finished with the keyboard alone and opens lesson 2', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Locked: finish Home row and columns first')).toBeVisible();
  await page.keyboard.press('Enter');

  const runs: [string, string[]][] = [
    ['Press each key in turn', ['a', 's', 'd', 'f', 'j', 'k', 'l', ';']],
    ['Stay in the column of D', ['d', 'e', 'd', 'c', 'd']],
    [', left hand', ['z', 'x', 'c', 'v', 'b']],
    [', right hand', ['n', 'm', ',', '.', '/']],
  ];
  for (const [ask, keys] of runs) {
    await expect(page.getByRole('heading', { name: ask })).toBeVisible();
    await pressAll(page, keys);
  }
  for (const word of ['boxcar', 'maximum']) {
    await expect(page.getByText('Type this').locator('..')).toContainText(word);
    await expect(page.getByLabel('Type here')).toHaveValue('');
    await page.keyboard.type(word);
  }
  await expect(page.getByRole('heading', { name: 'Lesson 1 finished' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Next: Thumbs' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Press Space three times' })).toBeVisible();
});

test('a wrong letter in a text asks for Backspace', async ({ page }) => {
  await startWith(
    page,
    progress(['home-row', 'column-middle', 'bottom-left', 'bottom-right'], []),
  );
  await goToLesson(page, 'columns');
  await page.keyboard.type('bx');
  await expect(page.locator('p[data-status="wrong"]')).toContainText('Character 2 is wrong.');
  await expect(look(page, 'Bksp')).toHaveAttribute('data-look', 'target');
  await page.keyboard.press('Backspace');
  await page.keyboard.type('oxcar');
  await expect(page.getByText('Type this').locator('..')).toContainText('maximum');
});

test('the address of a locked lesson gives the list and says what to finish', async ({ page }) => {
  await page.goto('/#/modifiers');
  await expect(page.getByText('Ctrl, Alt, Shift and Win is locked. Finish Thumbs first.')).toBeVisible();
});

test('a reload keeps the passed exercises and goes on at the same one', async ({ page }) => {
  await openLesson(page, 'columns');
  await pressAll(page, ['a', 's', 'd', 'f', 'j', 'k', 'l', ';']);
  await expect(page.getByRole('heading', { name: 'Stay in the column of D' })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('heading', { name: 'Stay in the column of D' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Exercise 1, done' })).toBeVisible();
});

test('the left Ctrl does not count for the right one', async ({ page }) => {
  await openLesson(page, 'modifiers', ['columns', 'thumbs']);
  await pressAll(page, ['ControlLeft', 'AltLeft', 'ControlLeft']);
  await expect(page.locator('p[data-status="wrong"]')).toHaveText(
    'That was the left Ctrl. Use the right one: right thumb, above Enter.',
  );
  await page.keyboard.press('ControlRight');
  await expect(page.getByRole('heading', { name: 'Press Win' })).toBeVisible();
});

test('losing the window forgets the held keys and pauses', async ({ page }) => {
  await openLesson(page, 'modifiers', ['columns', 'thumbs']);
  await page.keyboard.down('ControlLeft');
  await expect(page.locator('[data-look="right"]')).toHaveCount(1);

  // Tests cannot take the focus from the window itself: this is what Chrome sends when it is lost.
  await page.evaluate(() => {
    document.hasFocus = () => false;
    (document.activeElement as HTMLElement).blur();
    window.dispatchEvent(new Event('blur'));
  });
  await expect(page.getByText('Paused: you left the window.')).toBeVisible();
  await expect(page.locator('[data-look="held"], [data-look="right"]')).toHaveCount(0);

  await expect(page.getByRole('button', { name: 'Continue' })).toBeFocused();
  await page.keyboard.up('ControlLeft');
  await page.keyboard.press('Enter');
  await pressAll(page, ['AltLeft', 'ControlRight']);
  await expect(page.getByRole('heading', { name: 'Press Win' })).toBeVisible();
});

test('holding both Shifts leaves the exercise, and Esc goes back to it', async ({ page }) => {
  await openLesson(page, 'columns');
  await page.keyboard.press('a');
  await page.keyboard.down('ShiftLeft');
  await page.keyboard.down('ShiftRight');
  await expect(page.getByRole('button', { name: 'Continue' })).toBeFocused();
  await page.keyboard.up('ShiftLeft');
  await page.keyboard.up('ShiftRight');

  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Start again' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('application')).toBeFocused();
  await page.keyboard.press('s');
  await expect(look(page, 'D')).toHaveAttribute('data-look', 'target');
});

test('a click outside pauses the exercise', async ({ page }) => {
  await openLesson(page, 'columns');
  await page.getByText('Your fingers rest where').click();
  await expect(page.getByRole('button', { name: 'Continue' })).toBeFocused();
});

test('from memory, the key shows after a miss', async ({ page }) => {
  await startWith(
    page,
    progress(['space', 'enter', 'backspace', 'del'], ['columns'], 'large-memory'),
  );
  await goToLesson(page, 'thumbs');
  await expect(page.getByText('From memory')).toBeVisible();
  await expect(page.locator('[data-look="target"]')).toHaveCount(0);
  await page.keyboard.press('Enter');
  await expect(look(page, 'Space')).toHaveAttribute('data-look', 'target');
  await page.keyboard.press('Space');
  await expect(page.locator('[data-look="target"]')).toHaveCount(0);
});

test('a shortcut that was taken can be counted, and is marked so', async ({ page }) => {
  await startWith(page, progress(['find-mods'], ['columns', 'thumbs'], 'find-win'));
  await goToLesson(page, 'modifiers');
  await page.keyboard.press('a');
  await page.getByRole('button', { name: 'Count it' }).click();
  await expect(page.getByRole('button', { name: 'Exercise 2, done, checked by you' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Hold the Shift of the other hand' })).toBeVisible();
});

test('a self-check says that the page cannot see it', async ({ page }) => {
  await startWith(page, progress([], ['columns', 'thumbs'], 'alt-tab'));
  await page.goto('/#/modifiers');
  await expect(page.getByText('This page cannot see Alt+Tab.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'I did it' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Which hand holds?' })).toBeVisible();
});

test('a character of another Windows layout is not judged as a mistake', async ({ page }) => {
  await openLesson(page, 'columns');
  await page.getByRole('application').dispatchEvent('keydown', { code: 'Semicolon', key: 'ñ' });
  await expect(page.locator('p[data-status="wrong"]')).toContainText('needs the US layout.');
});

test('progress that cannot be read starts fresh and says where the old data is', async ({ page }) => {
  await startWith(page, '{broken');
  await expect(page.getByText('could not be read')).toContainText('advantage-360-tutorial-unreadable');
  await page.getByRole('button', { name: 'Dismiss' }).click();
  await expect(page.getByText('could not be read')).toHaveCount(0);
});

test('without storage the lessons still work, and the page says so', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get: () => {
        throw new DOMException('denied', 'SecurityError');
      },
    });
  });
  await page.goto('/#/columns');
  await expect(page.getByText('Chrome is not letting this page save')).toBeVisible();
  await page.keyboard.press('a');
  await expect(look(page, 'S')).toHaveAttribute('data-look', 'target');
});

test('a narrow window scrolls the keyboard and nothing else', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await openLesson(page, 'columns');
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});

test('an accent lights its key, then the letter', async ({ page }) => {
  await startWith(page, progress([], ['columns', 'shortcuts', 'english'], 'spanish-a'));
  await goToLesson(page, 'spanish');
  const target = page.locator('[data-look="target"]');
  await expect(target).toContainText('\u0301');

  await page.getByLabel('Type here').dispatchEvent('keydown', { code: 'BracketLeft', key: 'Dead' });
  await expect(target).toHaveText('A');
});

test('a key with a job of its own is named and lit on its layer', async ({ page }) => {
  await startWith(page, progress([], ['columns', 'modifiers', 'moved-keys'], 'mod-version'));
  await goToLesson(page, 'layers');
  await expect(page.getByText('This page cannot see Mod+V.')).toBeVisible();
  await expect(page.locator('[data-look="target"]')).toHaveText(['Modhold', 'Ver']);
});
