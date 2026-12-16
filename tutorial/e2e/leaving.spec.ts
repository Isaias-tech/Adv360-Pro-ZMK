import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { goToLesson, progress, startWith } from './qa-support.ts';

async function openAt(page: Page, lesson: string, finished: string[], last: string | null = null) {
  await startWith(page, progress([], finished, last));
  await goToLesson(page, lesson);
}

/** Windows can take a release without the window losing the focus: the page then never hears of it. */
async function pressWithoutRelease(page: Page, code: string, key: string) {
  await page.evaluate(
    ([code, key]) =>
      document.activeElement!.dispatchEvent(
        new KeyboardEvent('keydown', { code, key, metaKey: key === 'Meta', bubbles: true }),
      ),
    [code, key],
  );
}

async function holdBothShifts(page: Page) {
  await page.keyboard.down('ShiftLeft');
  await page.keyboard.down('ShiftRight');
}

const wrongMessage = (page: Page) => page.locator('p[data-status="wrong"]');

test('a lost release of Win does not spoil the next key', async ({ page }) => {
  await openAt(page, 'columns', []);
  await pressWithoutRelease(page, 'MetaLeft', 'Meta');
  await page.keyboard.press('a');
  await expect(page.locator('[data-look="target"]')).toHaveText('S');
  await expect(wrongMessage(page)).toHaveCount(0);
});

test('a lost release still lets both Shifts leave', async ({ page }) => {
  await openAt(page, 'columns', []);
  await pressWithoutRelease(page, 'KeyQ', 'q');
  await holdBothShifts(page);
  await expect(page.getByRole('button', { name: 'Continue' })).toBeFocused();
});

test('a lost release still lets a passed exercise go on', async ({ page }) => {
  await openAt(page, 'columns', []);
  await pressWithoutRelease(page, 'KeyQ', 'q');
  for (const key of ['a', 's', 'd', 'f', 'j', 'k', 'l', ';']) {
    await page.keyboard.press(key);
  }
  await expect(page.getByRole('heading', { name: 'Stay in the column of D' })).toBeVisible();
});

test('leaving with both Shifts is never shown as a mistake', async ({ page }) => {
  await openAt(page, 'modifiers', ['columns', 'thumbs']);
  await holdBothShifts(page);
  await expect(page.locator('[data-leaving]')).toBeVisible();
  // Asked once, not awaited: the pause that follows would hide a mistake.
  expect(await wrongMessage(page).count()).toBe(0);
  await expect(page.getByRole('button', { name: 'Continue' })).toBeFocused();
});

test('one Shift, pressed and let go, is still a wrong key', async ({ page }) => {
  await openAt(page, 'modifiers', ['columns', 'thumbs']);
  await page.keyboard.press('ShiftLeft');
  await expect(wrongMessage(page)).toBeVisible();
});

test('the first stop of the Tab key goes to the exercise', async ({ page }) => {
  await openAt(page, 'columns', []);
  const firstStop = page.locator('a[href], button').first();
  await expect(firstStop).toHaveText('Go to the exercise');
  await firstStop.focus();
  await expect(firstStop).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Continue' })).toBeFocused();
});

for (const size of [{ width: 1536, height: 730 }, { width: 768, height: 820 }]) {
  for (const [lesson, needed, last] of [
    ['mouse', 'editing', null],
    ['thumbs', 'columns', 'text-lines'],
  ] as const) {
    test(`the way out is in view at ${size.width}x${size.height}: ${lesson}`, async ({ page }) => {
      await page.setViewportSize(size);
      await openAt(page, lesson, [needed], last);
      const isOnTop = await page
        .getByText('Hold both Shift keys to leave the exercise')
        .evaluate((element) => {
          const { left, top, height } = element.getBoundingClientRect();
          const there = document.elementFromPoint(left + 10, top + height / 2);
          return there !== null && element.contains(there);
        });
      expect(isOnTop).toBe(true);
    });
  }
}
