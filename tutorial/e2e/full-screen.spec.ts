import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { goToLesson, progress, startWith } from './qa-support.ts';

type LockAnswer = 'given' | 'refused' | 'missing' | 'late';

declare global {
  interface Window {
    /** What the tests do to the stand-in for full screen. */
    fakeScreen: { answerLock: () => void; lose: () => void; refuseEnter: boolean; refuseExit: boolean };
  }
}

/** Full screen needs a real window and the owner's hands: the browser's part is played here. */
async function openWith(page: Page, lock: LockAnswer) {
  await page.addInitScript((lock) => {
    let element: Element | null = null;
    let resolveLock = () => {};
    const change = (next: Element | null) => {
      element = next;
      document.dispatchEvent(new Event('fullscreenchange'));
    };
    window.fakeScreen = {
      answerLock: () => resolveLock(),
      lose: () => change(null),
      refuseEnter: false,
      refuseExit: false,
    };
    Object.defineProperty(document, 'fullscreenElement', { get: () => element });
    Element.prototype.requestFullscreen = async function () {
      if (window.fakeScreen.refuseEnter) {
        throw new TypeError('refused');
      }
      change(this);
    };
    document.exitFullscreen = async () => {
      if (window.fakeScreen.refuseExit) {
        throw new TypeError('refused');
      }
      change(null);
    };
    const locks = {
      given: () => Promise.resolve(),
      refused: () => Promise.reject(new DOMException('refused', 'InvalidAccessError')),
      late: () => new Promise<void>((resolve) => (resolveLock = resolve)),
    };
    Object.defineProperty(navigator, 'keyboard', {
      value: lock === 'missing' ? {} : { lock: locks[lock], unlock: () => {} },
    });
  }, lock);
  await startWith(page, progress(['find-mods'], ['columns', 'thumbs'], 'find-win'));
  await goToLesson(page, 'modifiers');
}

const enter = (page: Page) => page.getByRole('button', { name: 'Full screen', exact: true });
const leave = (page: Page) => page.getByRole('button', { name: 'Leave full screen' });
const lost = (page: Page) => page.getByText('Paused: you left full screen');

test('with the lock, shortcuts come to the page', async ({ page }) => {
  await openWith(page, 'given');
  await enter(page).click();
  await expect(page.getByText('Shortcuts now come to this page.')).toBeVisible();
  await leave(page).click();
  await expect(enter(page)).toBeVisible();
  await expect(lost(page)).toHaveCount(0);
});

for (const lock of ['refused', 'missing'] as const) {
  test(`a ${lock} lock is said`, async ({ page }) => {
    await openWith(page, lock);
    await enter(page).click();
    await expect(page.getByText('Chrome did not hand over the shortcuts.')).toBeVisible();
  });
}

test('refused full screen is said', async ({ page }) => {
  await openWith(page, 'given');
  await page.evaluate(() => (window.fakeScreen.refuseEnter = true));
  await enter(page).click();
  await expect(page.getByText('Chrome did not open full screen.')).toBeVisible();
});

test('a lock that answers after full screen was lost changes nothing', async ({ page }) => {
  await openWith(page, 'late');
  await enter(page).click();
  await page.evaluate(() => window.fakeScreen.lose());
  await expect(lost(page)).toBeVisible();
  await page.evaluate(() => window.fakeScreen.answerLock());
  // Time for a wrong answer to show.
  await page.waitForTimeout(200);
  await expect(leave(page)).toHaveCount(0);
});

test('after a refused exit, a real loss is still seen as one', async ({ page }) => {
  await openWith(page, 'given');
  await enter(page).click();
  await page.evaluate(() => (window.fakeScreen.refuseExit = true));
  await leave(page).click();
  await page.evaluate(() => window.fakeScreen.lose());
  await expect(lost(page)).toBeVisible();
});
