import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { COMPUTER_KEY } from '../src/computer/computer.ts';

/** What differs in the page itself on a Mac: Caps, Cmd with the mouse, and an accent that waits. */

const PROGRESS_KEY = 'advantage-360-tutorial';

async function openOnMac(page: Page, lesson: string, needs: string, exercise: string) {
  const progress = {
    version: 1,
    passedExercises: {},
    finishedLessons: [needs],
    lastExercise: exercise,
  };
  await page.goto('/');
  await page.evaluate((saved) => {
    for (const [key, value] of Object.entries(saved)) {
      localStorage.setItem(key, value);
    }
  }, { [COMPUTER_KEY]: 'mac', [PROGRESS_KEY]: JSON.stringify(progress) });
  await page.reload();
  await page.goto(`/#/${lesson}`);
}

function shape(page: Page, name: string) {
  return page.getByRole('application').locator('text').filter({ hasText: name });
}

test('Caps passes with the press that turns it on and the release that turns it off', async ({ page }) => {
  await openOnMac(page, 'moved-keys', 'mac-modifiers', 'caps');
  await expect(page.getByRole('application')).toBeFocused();
  await page.keyboard.down('CapsLock');
  await expect(page.getByRole('img', { name: 'done', exact: true })).toHaveCount(1);
  await page.keyboard.up('CapsLock');
  await expect(page.getByRole('heading', { name: 'The key below X' })).toBeVisible();
});

test('a click reaches inside with Cmd, and not with Control', async ({ page }) => {
  await openOnMac(page, 'mouse', 'mac-editing', 'mac-mouse-inside');
  await expect(page.getByRole('application')).toBeFocused();
  await page.keyboard.down('MetaLeft');
  await expect(page.getByText('Cmd is down: a click reaches inside, the wheel zooms.')).toBeVisible();
  await shape(page, 'button').click();
  await page.keyboard.up('MetaLeft');
  await expect(page.getByRole('heading', { name: 'Hold Option, drag the circle' })).toBeVisible();
});

test('an accent that waits in the text is not a mistake', async ({ page }) => {
  await openOnMac(page, 'spanish', 'english', 'spanish-a');
  const field = page.getByRole('textbox', { name: 'Type here' });
  await expect(field).toBeFocused();

  const browser = await page.context().newCDPSession(page);
  await browser.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Dead', code: 'BracketLeft' });
  await browser.send('Input.imeSetComposition', { text: '´', selectionStart: 1, selectionEnd: 1 });
  await expect(field).toHaveValue('´');
  await expect(page.locator('p[data-status="wrong"]')).toHaveCount(0);

  await browser.send('Input.insertText', { text: 'á' });
  await browser.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Dead', code: 'BracketLeft' });
  await expect(page.getByRole('heading', { name: 'The accent, then e' })).toBeVisible();
});
