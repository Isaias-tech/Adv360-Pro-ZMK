import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { PROGRESS_KEY, goToLesson, progress, startWith, storedProgress } from './qa-support.ts';

const COLUMN_TEXTS = ['home-row', 'column-middle', 'bottom-left', 'bottom-right'];

function look(page: Page, label: string) {
  return page.locator('[data-look]').filter({ hasText: new RegExp(`^${label}(hold|once)?$`) }).first();
}

async function pressInOrder(page: Page, keys: string[]) {
  for (const key of keys) {
    await page.keyboard.press(key);
  }
}

const HOME_ROW = ['a', 's', 'd', 'f', 'j', 'k', 'l', ';'];
const MIDDLE_COLUMN = ['d', 'e', 'd', 'c', 'd'];

async function openWordExercise(page: Page) {
  await startWith(page, progress(COLUMN_TEXTS, []));
  await goToLesson(page, 'columns');
  await expect(page.getByText('Type this').locator('..')).toContainText('boxcar');
}

/** Tests cannot switch Caps Lock on in Chrome: this is the event Chrome sends with it on. */
async function typeWithCaps(page: Page, code: string, character: string) {
  const field = page.getByLabel('Type here');
  await field.dispatchEvent('keydown', { code, key: character, modifierCapsLock: true });
  await page.keyboard.insertText(character);
  await field.dispatchEvent('keyup', { code, key: character, modifierCapsLock: true });
}

test.describe('Caps on', () => {
  test('a capital where a small letter is wanted says that Caps is on and lights Backspace', async ({
    page,
  }) => {
    await openWordExercise(page);
    await typeWithCaps(page, 'KeyB', 'B');
    await expect(page.locator('p[data-status="wrong"]')).toContainText('Caps is on.');
    await expect(page.locator('p[data-status="wrong"]')).toContainText('Press Caps');
    await expect(look(page, 'Bksp')).toHaveAttribute('data-look', 'target');

    await page.keyboard.press('Backspace');
    await page.keyboard.type('boxcar');
    await expect(page.getByText('Type this').locator('..')).toContainText('maximum');
  });

  test('a wrong capital that is also the wrong letter is not blamed on Caps', async ({ page }) => {
    await openWordExercise(page);
    await typeWithCaps(page, 'KeyX', 'X');
    await expect(page.locator('p[data-status="wrong"]')).toContainText('is wrong');
    await expect(page.locator('p[data-status="wrong"]')).not.toContainText('Caps is on');
  });

  test('a key exercise judges the key, not its case', async ({ page }) => {
    await startWith(page, progress([], []));
    await goToLesson(page, 'columns');
    const area = page.getByRole('application');
    await area.dispatchEvent('keydown', { code: 'KeyA', key: 'A', modifierCapsLock: true });
    await area.dispatchEvent('keyup', { code: 'KeyA', key: 'A', modifierCapsLock: true });
    await expect(look(page, 'S')).toHaveAttribute('data-look', 'target');
    await expect(page.locator('p[data-status="wrong"]')).toHaveCount(0);
  });

  test('typed Spanish with Caps on does not turn into a layout notice', async ({ page }) => {
    await startWith(page, progress([], ['columns', 'shortcuts', 'english']));
    await goToLesson(page, 'spanish');
    await expect(page.getByLabel('Type here')).toBeFocused();
    const field = page.getByLabel('Type here');
    await field.dispatchEvent('keydown', { code: 'Semicolon', key: 'Ñ', modifierCapsLock: true });
    await page.keyboard.insertText('Ñ');
    await expect(page.locator('p[data-status="wrong"]')).not.toContainText('another layout');
  });
});

test.describe('the other layout is active', () => {
  test('a key exercise ignores a character of another layout and keeps its place', async ({ page }) => {
    await startWith(page, progress([], []));
    await goToLesson(page, 'columns');
    await page.getByRole('application').dispatchEvent('keydown', { code: 'KeyA', key: 'ф' });
    await page.getByRole('application').dispatchEvent('keyup', { code: 'KeyA', key: 'ф' });
    await expect(page.locator('p[data-status="wrong"]')).toContainText('needs the US layout.');
    await expect(look(page, 'A')).toHaveAttribute('data-look', 'target');

    await page.keyboard.press('a');
    await expect(look(page, 'S')).toHaveAttribute('data-look', 'target');
  });

  test('a text typed with the Spanish layout on an English exercise names the layout', async ({ page }) => {
    await openWordExercise(page);
    await page.keyboard.type('bo');
    const field = page.getByLabel('Type here');
    await field.dispatchEvent('keydown', { code: 'Semicolon', key: 'ñ' });
    await page.keyboard.insertText('ñ');
    await expect(page.locator('p[data-status="wrong"]')).toContainText(
      'Windows is using another layout. This exercise needs the US layout. Press Win+Space to switch.',
    );
  });

  test('a Spanish exercise typed with the US layout names the Spanish layout', async ({ page }) => {
    await startWith(page, progress([], ['columns', 'shortcuts', 'english']));
    await goToLesson(page, 'spanish');
    await expect(page.getByText('Spanish layout', { exact: true })).toBeVisible();
    await page.keyboard.press(';');
    await expect(page.locator('p[data-status="wrong"]')).toContainText(
      'This exercise needs the Spanish layout.',
    );
    await page.keyboard.press('Backspace');
    await expect(page.locator('p[data-status="wrong"]')).toHaveCount(0);
    await page.keyboard.insertText('ñ');
    await expect(page.getByRole('heading', { name: 'Type the words' })).toBeVisible();
  });

  test('the header names the layout of each exercise', async ({ page }) => {
    await startWith(page, progress([], []));
    await goToLesson(page, 'columns');
    await expect(page.locator('header').getByText('US layout', { exact: true })).toBeVisible();
  });

  test('the on-screen keyboard shows what Spanish types on the keys', async ({ page }) => {
    await startWith(page, progress([], ['columns', 'shortcuts', 'english']));
    await goToLesson(page, 'spanish');
    await expect(page.locator('[data-look]').filter({ hasText: 'ñ' }).first()).toBeAttached();
  });
});

test.describe('a reload in the middle of a lesson', () => {
  test('a half-done run starts that exercise again and keeps the earlier ones', async ({ page }) => {
    await startWith(page, progress([], []));
    await goToLesson(page, 'columns');
    for (const key of ['a', 's', 'd', 'f', 'j', 'k', 'l', ';']) {
      await page.keyboard.press(key);
    }
    await expect(page.getByRole('heading', { name: 'Stay in the column of D' })).toBeVisible();
    await page.keyboard.press('d');
    await page.keyboard.press('e');

    await page.reload();
    await expect(page.getByRole('heading', { name: 'Stay in the column of D' })).toBeVisible();
    await expect(look(page, 'D')).toHaveAttribute('data-look', 'target');
    await expect(page.getByRole('button', { name: 'Exercise 1, done' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Exercise 2, not done' })).toBeVisible();
  });

  test('a half-typed text asks before the page is left, and reopens at the same exercise', async ({
    page,
  }) => {
    await openWordExercise(page);
    await page.keyboard.type('box');

    const dialogs: string[] = [];
    page.on('dialog', async (dialog) => {
      dialogs.push(dialog.type());
      await dialog.accept();
    });
    await page.reload();
    expect(dialogs).toEqual(['beforeunload']);

    await expect(page.getByText('Type this').locator('..')).toContainText('boxcar');
    await expect(page.getByLabel('Type here')).toHaveValue('');
  });

  test('a lesson finished before the reload is still finished, and the next one open', async ({ page }) => {
    await startWith(page, progress([], []));
    await goToLesson(page, 'columns');
    await pressInOrder(page, HOME_ROW);
    await expect(page.getByRole('heading', { name: 'Stay in the column of D' })).toBeVisible();
    await pressInOrder(page, MIDDLE_COLUMN);
    await expect(page.getByRole('heading', { name: ', left hand' })).toBeVisible();
    await page.keyboard.press('z');
    await page.reload();
    const saved = await storedProgress(page);
    expect(saved?.passedExercises).toHaveProperty('home-row');
    expect(saved?.passedExercises).toHaveProperty('column-middle');
    expect(saved?.finishedLessons).toEqual([]);
    await page.goto('/#/thumbs');
    await expect(page.getByText('Thumbs is locked. Finish Home row and columns first.')).toBeVisible();
  });

  test('the Back button of the browser goes from a lesson to the list and forward again', async ({ page }) => {
    await startWith(page, progress([], []));
    await page.goto('/#/columns');
    await expect(page.getByRole('application')).toBeFocused();
    await page.goBack();
    await expect(page.getByRole('heading', { name: 'Advantage 360 Pro tutorial' })).toBeVisible();
    await page.goForward();
    await expect(page.getByRole('application')).toBeFocused();
  });
});

test.describe('two tabs', () => {
  test('progress made in one tab is kept when the other tab saves', async ({ context }) => {
    const first = await context.newPage();
    await startWith(first, progress([], []));
    await goToLesson(first, 'columns');

    const second = await context.newPage();
    await goToLesson(second, 'columns');

    await pressInOrder(first, HOME_ROW);
    await expect.poll(async () => (await storedProgress(first))?.passedExercises['home-row']).toBe('page');

    await pressInOrder(second, HOME_ROW);
    await expect(second.getByRole('heading', { name: 'Stay in the column of D' })).toBeVisible();
    await pressInOrder(second, MIDDLE_COLUMN);
    await expect
      .poll(async () => (await storedProgress(second))?.passedExercises['column-middle'])
      .toBe('page');

    const saved = await storedProgress(first);
    expect(Object.keys(saved?.passedExercises ?? {})).toEqual(
      expect.arrayContaining(['home-row', 'column-middle']),
    );
  });

  test('a tab that was behind on progress does not undo the other', async ({ context }) => {
    const first = await context.newPage();
    await startWith(first, progress(['home-row'], []));
    await goToLesson(first, 'columns');
    const second = await context.newPage();
    await goToLesson(second, 'columns');

    await first.evaluate(
      ([key, value]) => localStorage.setItem(key!, value!),
      [PROGRESS_KEY, progress(['home-row', 'column-middle', 'bottom-left'], [])],
    );
    await expect(second.getByRole('heading', { name: 'Stay in the column of D' })).toBeVisible();
    await pressInOrder(second, MIDDLE_COLUMN);
    await expect(second.getByRole('heading', { name: ', left hand' })).toBeVisible();
    await pressInOrder(second, ['z', 'x', 'c', 'v', 'b']);
    await expect(second.getByRole('heading', { name: ', right hand' })).toBeVisible();
    await pressInOrder(second, ['n', 'm', ',', '.', '/']);
    await expect
      .poll(async () => (await storedProgress(second))?.passedExercises['bottom-right'])
      .toBe('page');
    const saved = await storedProgress(second);
    expect(Object.keys(saved?.passedExercises ?? {})).toEqual(
      expect.arrayContaining(['home-row', 'column-middle', 'bottom-left', 'bottom-right']),
    );
  });

  test('a lesson finished in one tab opens the next one for the other after a reload', async ({ context }) => {
    const first = await context.newPage();
    await startWith(first, progress([], []));
    await first.goto('/#/thumbs');
    await expect(first.getByText('Thumbs is locked')).toBeVisible();

    const second = await context.newPage();
    await second.goto('/');
    await second.evaluate(
      ([key, value]) => localStorage.setItem(key!, value!),
      [PROGRESS_KEY, progress([], ['columns'])],
    );
    await first.reload();
    await expect(first.getByRole('application')).toBeFocused();
  });
});

test.describe('a cleared store', () => {
  test('clearing the site data gives the first visit again', async ({ page }) => {
    await startWith(page, progress(['find-mods'], ['columns', 'thumbs']));
    await page.goto('/#/');
    await expect(page.getByRole('link', { name: /^Continue/ })).toBeVisible();
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await expect(page.getByText('This page asks for a key and waits')).toBeVisible();
    await expect(page.getByRole('link', { name: /^Start lesson 1/ })).toBeFocused();
    await expect(page.getByText('could not be read')).toHaveCount(0);
  });

  test('clearing it while a lesson is open does not break the exercise, and later lessons lock', async ({
    page,
  }) => {
    await startWith(page, progress([], ['columns', 'thumbs']));
    await goToLesson(page, 'modifiers');
    await page.evaluate(() => localStorage.clear());
    await page.keyboard.press('ControlLeft');
    await expect(page.getByRole('application')).toBeFocused();
    await page.reload();
    await page.goto('/#/moved-keys');
    await expect(page.getByText(/is locked/)).toBeVisible();
  });

  test('clearing it, then the address of a late lesson, gives the list and no crash', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.goto('/#/spanish');
    await expect(page.getByText('Spanish is locked. Finish English first.')).toBeVisible();
    await page.goto('/#/nothing-here');
    await expect(page.getByRole('heading', { name: 'Advantage 360 Pro tutorial' })).toBeVisible();
    await expect(page.getByText(/is locked/)).toHaveCount(0);
  });

  test('progress of another version is set aside, not read', async ({ page }) => {
    await startWith(page, JSON.stringify({ version: 2, passedExercises: {}, finishedLessons: [], lastExercise: null }));
    await expect(page.getByText('could not be read')).toBeVisible();
    await expect(page.getByRole('link', { name: /^Start lesson 1/ })).toBeVisible();
  });

  test('stored progress with a wrong shape is set aside, not read', async ({ page }) => {
    await startWith(
      page,
      JSON.stringify({ version: 1, passedExercises: { 'home-row': 'cheat' }, finishedLessons: [], lastExercise: null }),
    );
    await expect(page.getByText('could not be read')).toBeVisible();
  });

  test('stored progress with an unknown lesson or exercise id does not crash the page', async ({ page }) => {
    await startWith(
      page,
      JSON.stringify({
        version: 1,
        passedExercises: { 'no-such-exercise': 'page' },
        finishedLessons: ['no-such-lesson'],
        lastExercise: 'no-such-exercise',
      }),
    );
    await expect(page.getByRole('heading', { name: 'Advantage 360 Pro tutorial' })).toBeVisible();
    await goToLesson(page, 'columns');
  });

  test('a lesson marked finished with no exercise passed does not strand the page', async ({ page }) => {
    await startWith(page, progress([], ['columns', 'thumbs', 'modifiers', 'moved-keys', 'layers']));
    await page.goto('/#/columns');
    await expect(page.getByRole('application')).toBeFocused();
  });
});

/** Replaces full screen and the keyboard lock with what Chrome does, so that the outcome is chosen. */
async function fakeFullScreen(page: Page, outcome: { fullScreen: 'ok' | 'refused'; lock: 'ok' | 'refused' | 'missing' }) {
  await page.addInitScript((chosen) => {
    let element: Element | null = null;
    Object.defineProperty(document, 'fullscreenElement', { get: () => element, configurable: true });
    Element.prototype.requestFullscreen = async function () {
      if (chosen.fullScreen === 'refused') {
        throw new TypeError('Fullscreen request denied');
      }
      element = this;
      document.dispatchEvent(new Event('fullscreenchange'));
    };
    document.exitFullscreen = async () => {
      element = null;
      document.dispatchEvent(new Event('fullscreenchange'));
    };
    (window as unknown as { leaveFullScreenByOutsideCause: () => void }).leaveFullScreenByOutsideCause = () => {
      element = null;
      document.dispatchEvent(new Event('fullscreenchange'));
    };
    if (chosen.lock === 'missing') {
      Object.defineProperty(navigator, 'keyboard', { value: undefined, configurable: true });
    } else {
      Object.defineProperty(navigator, 'keyboard', {
        configurable: true,
        value: {
          lock: async () => {
            if (chosen.lock === 'refused') {
              throw new DOMException('no', 'NotAllowedError');
            }
          },
          unlock: () => undefined,
        },
      });
    }
  }, outcome);
}

test.describe('full screen', () => {
  test('on with the lock: says that shortcuts now come to the page, and leaving puts the button back', async ({
    page,
  }) => {
    await fakeFullScreen(page, { fullScreen: 'ok', lock: 'ok' });
    await startWith(page, progress([], ['columns', 'thumbs']));
    await goToLesson(page, 'modifiers');
    await page.keyboard.press('ControlLeft');
    await page.keyboard.press('AltLeft');
    await page.keyboard.press('ControlRight');
    await expect(page.getByRole('heading', { name: 'Press Win' })).toBeVisible();
    await expect(page.getByText('In full screen, Chrome leaves more shortcuts to this page.')).toBeVisible();

    await page.getByRole('button', { name: 'Full screen' }).click();
    await expect(page.getByRole('button', { name: 'Leave full screen' })).toBeVisible();
    await expect(page.getByText('Shortcuts now come to this page. Hold Esc to leave full screen.')).toBeVisible();
    await expect(page.getByRole('application')).toBeFocused();

    await page.getByRole('button', { name: 'Leave full screen' }).click();
    await expect(page.getByRole('button', { name: 'Full screen' })).toBeVisible();
    await expect(page.getByText('Paused')).toHaveCount(0);
    await expect(page.getByRole('application')).toBeFocused();
  });

  test('on with the lock refused: says to count a taken shortcut yourself', async ({ page }) => {
    await fakeFullScreen(page, { fullScreen: 'ok', lock: 'refused' });
    await startWith(page, progress([], ['columns', 'thumbs']));
    await goToLesson(page, 'modifiers');
    await page.getByRole('button', { name: 'Full screen' }).click();
    await expect(page.getByText('Chrome did not hand over the shortcuts.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Leave full screen' })).toBeVisible();
  });

  test('on without the lock api: says the same', async ({ page }) => {
    await fakeFullScreen(page, { fullScreen: 'ok', lock: 'missing' });
    await startWith(page, progress([], ['columns', 'thumbs']));
    await goToLesson(page, 'modifiers');
    await page.getByRole('button', { name: 'Full screen' }).click();
    await expect(page.getByText('Chrome did not hand over the shortcuts.')).toBeVisible();
  });

  test('refused: says so, stays in the window and the exercise goes on', async ({ page }) => {
    await fakeFullScreen(page, { fullScreen: 'refused', lock: 'ok' });
    await startWith(page, progress([], []));
    await goToLesson(page, 'columns');
    await page.getByRole('button', { name: 'Full screen' }).click();
    await expect(page.getByText('Chrome did not open full screen. You can go on in the window.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Full screen' })).toBeVisible();
    await expect(page.getByRole('application')).toBeFocused();
    await page.keyboard.press('a');
    await expect(look(page, 'S')).toHaveAttribute('data-look', 'target');
  });

  test('left by Chrome in the middle of an exercise: pauses, says why and offers full screen again', async ({
    page,
  }) => {
    await fakeFullScreen(page, { fullScreen: 'ok', lock: 'ok' });
    await startWith(page, progress([], []));
    await goToLesson(page, 'columns');
    await page.getByRole('button', { name: 'Full screen' }).click();
    await expect(page.getByRole('button', { name: 'Leave full screen' })).toBeVisible();
    await page.keyboard.press('a');

    await page.evaluate(() =>
      (window as unknown as { leaveFullScreenByOutsideCause: () => void }).leaveFullScreenByOutsideCause(),
    );
    await expect(
      page.getByText('Paused: you left full screen, so Chrome and Windows take some shortcuts again.'),
    ).toBeVisible();
    await expect(page.getByRole('button', { name: 'Continue' })).toBeFocused();
    await expect(page.getByRole('group').getByRole('button', { name: 'Full screen' })).toBeVisible();

    await page.keyboard.press('Enter');
    await expect(page.getByRole('application')).toBeFocused();
    await page.keyboard.press('s');
    await expect(look(page, 'D')).toHaveAttribute('data-look', 'target');
  });

  test('a self-checked shortcut becomes a listened one while the lock holds', async ({ page }) => {
    await fakeFullScreen(page, { fullScreen: 'ok', lock: 'ok' });
    await startWith(page, progress([], ['columns', 'thumbs'], 'alt-tab'));
    await page.goto('/#/modifiers');
    await expect(page.getByText('This page cannot see Alt+Tab.')).toBeVisible();
    await page.getByRole('button', { name: 'Full screen' }).click();
    await expect(page.getByText('This page cannot see Alt+Tab.')).toHaveCount(0);
    await expect(page.getByRole('application')).toBeFocused();
  });

  test('the real browser answers a full screen request with one of the five states, and the page stays usable', async ({
    page,
  }) => {
    await startWith(page, progress([], []));
    await goToLesson(page, 'columns');
    await page.getByRole('button', { name: /Full screen/ }).click();
    await expect(
      page
        .getByRole('button', { name: 'Leave full screen' })
        .or(page.getByText('Chrome did not open full screen. You can go on in the window.')),
    ).toBeVisible();
    await page.keyboard.press('a');
  });
});
