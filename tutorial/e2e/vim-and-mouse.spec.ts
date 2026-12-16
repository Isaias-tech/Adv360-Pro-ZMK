import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

const PROGRESS_KEY = 'advantage-360-tutorial';

/** Opens a lesson at one exercise, as if the ones before it were done in an earlier visit. */
async function openExercise(page: Page, lesson: string, needs: string, exercise: string) {
  const progress = {
    version: 1,
    passedExercises: {},
    finishedLessons: [needs],
    lastExercise: exercise,
  };
  await page.goto('/');
  await page.evaluate(
    ([key, value]) => localStorage.setItem(key!, value!),
    [PROGRESS_KEY, JSON.stringify(progress)],
  );
  await page.reload();
  await page.goto(`/#/${lesson}`);
}

async function openVim(page: Page, exercise: string) {
  await openExercise(page, 'vim-start', 'shortcuts', exercise);
  await expect(page.getByRole('textbox', { name: 'Your text' })).toBeFocused();
}

async function openCanvas(page: Page, exercise: string) {
  await openExercise(page, 'mouse', 'editing', exercise);
  await expect(page.getByRole('application')).toBeFocused();
}

function shape(page: Page, name: string) {
  return page.getByRole('application').locator('text').filter({ hasText: name });
}

async function dragShape(page: Page, name: string) {
  const box = (await shape(page, name).boundingBox())!;
  const start = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + 60, start.y + 20, { steps: 4 });
  await page.mouse.up();
}

test.describe('the Vim editor', () => {
  test('passes when the text is right and the mode is normal again', async ({ page }) => {
    await openVim(page, 'vim-first-insert');
    await page.keyboard.press('i');
    await page.keyboard.type('name');
    await expect(page.getByText('The text is right. Press Esc to finish.')).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(page.getByRole('heading', { name: 'Add the missing name' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Your text' })).toBeFocused();
  });

  test('refuses :q with unsaved changes and stays in the exercise', async ({ page }) => {
    await openVim(page, 'vim-save');
    await page.keyboard.type('x:q');
    await page.keyboard.press('Enter');
    await expect(page.getByText('E37: No write since last change.')).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Your text' })).toBeFocused();
  });

  test('undoes everything typed in one stay in insert mode', async ({ page }) => {
    await openVim(page, 'vim-save');
    const text = page.getByRole('textbox', { name: 'Your text' });
    await page.keyboard.type('ciwsome words');
    await page.keyboard.press('Escape');
    await expect(text).toContainText('port: some words');
    await page.keyboard.press('u');
    await expect(text).toContainText('port: 300');
  });

  test('shows the hint and then the keys with F1, and starts again', async ({ page }) => {
    await openVim(page, 'vim-first-insert');
    await page.keyboard.press('F1');
    await expect(page.getByText('Press i, type the word')).toBeVisible();
    await page.keyboard.press('F1');
    await expect(page.getByText('iname<Esc>')).toBeVisible();

    await page.keyboard.press('x');
    await page.getByRole('button', { name: 'Start again' }).click();
    await expect(page.getByRole('textbox', { name: 'Your text' })).toContainText("const  = 'Ada';");
    await expect(page.getByRole('textbox', { name: 'Your text' })).toBeFocused();
  });

  test('can be left with both Shift keys', async ({ page }) => {
    await openVim(page, 'vim-first-insert');
    await page.keyboard.down('ShiftLeft');
    await page.keyboard.down('ShiftRight');
    await expect(page.getByRole('button', { name: 'Continue' })).toBeFocused();
    await page.keyboard.up('ShiftLeft');
    await page.keyboard.up('ShiftRight');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('textbox', { name: 'Your text' })).toBeFocused();
  });
});

test.describe('the mouse canvas', () => {
  test('needs the key held for the whole drag', async ({ page }) => {
    await openCanvas(page, 'mouse-copy');
    await dragShape(page, 'circle');
    await expect(page.locator('p[data-status="wrong"]')).toContainText('Hold Alt first');

    await page.keyboard.down('AltLeft');
    await dragShape(page, 'circle');
    await page.keyboard.up('AltLeft');
    await expect(page.getByRole('heading', { name: 'Hold Shift, drag the square' })).toBeVisible();
  });

  test('zooms the canvas and not the page', async ({ page }) => {
    await openCanvas(page, 'mouse-zoom');
    await shape(page, 'square').hover();
    await page.keyboard.down('ControlLeft');
    await page.mouse.wheel(0, -100);
    await expect(page.getByText('115%')).toBeVisible();
    await page.keyboard.up('ControlLeft');
    await expect(page.getByRole('heading', { name: 'Hold Shift, click the square' })).toBeVisible();
    expect(await page.evaluate(() => window.visualViewport?.scale)).toBe(1);
  });

  test('does not count an action on nothing', async ({ page }) => {
    await openCanvas(page, 'mouse-add');
    await page.keyboard.down('ShiftLeft');
    await shape(page, 'circle').click();
    await expect(page.getByText('That one is already selected.').first()).toBeVisible();
    await shape(page, 'square').click();
    await page.keyboard.up('ShiftLeft');
    await expect(page.getByRole('heading', { name: 'Hold Ctrl, click the button' })).toBeVisible();
  });

  test('keeps the instruction in sight in a short window', async ({ page }) => {
    await page.setViewportSize({ width: 1536, height: 730 });
    await openCanvas(page, 'mouse-copy');
    await expect(page.getByRole('heading', { name: 'Hold Alt, drag the circle' })).toBeInViewport({
      ratio: 1,
    });
  });
});
