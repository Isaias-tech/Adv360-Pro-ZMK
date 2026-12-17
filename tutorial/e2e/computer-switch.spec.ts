import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { goToLesson, progress, startWith } from './qa-support.ts';

function choice(page: Page, name: 'Windows' | 'macOS') {
  return page.getByRole('group', { name: 'Computer' }).getByRole('radio', { name });
}

function keyOnDrawing(page: Page, label: string) {
  return page.locator('[data-look]').filter({ hasText: new RegExp(`^${label}(hold|once)?$`) });
}

test('the switch changes the key names in a lesson, and a reload keeps the choice', async ({ page }) => {
  await startWith(page, progress([], ['columns', 'thumbs']));
  await expect(choice(page, 'Windows')).toBeChecked();
  await goToLesson(page, 'modifiers');
  await expect(keyOnDrawing(page, 'Win')).toHaveCount(1);

  await page.goto('/#/');
  await page.getByText('macOS', { exact: true }).click();
  await expect(choice(page, 'macOS')).toBeChecked();
  await expect(choice(page, 'Windows')).not.toBeChecked();

  await page.reload();
  await expect(choice(page, 'macOS')).toBeChecked();
  await goToLesson(page, 'modifiers');
  await expect(keyOnDrawing(page, 'Cmd')).toHaveCount(1);
  await expect(keyOnDrawing(page, 'Win')).toHaveCount(0);
});

test('the switch works from the keyboard, keeps the focus and shows a ring', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: /^Start lesson 1/ })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('button', { name: 'Full screen' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(choice(page, 'Windows')).toBeFocused();

  await page.keyboard.press('ArrowRight');
  await expect(choice(page, 'macOS')).toBeChecked();
  await expect(choice(page, 'macOS')).toBeFocused();
  await expect(page.locator('label', { hasText: 'macOS' })).toHaveCSS('outline-style', 'solid');
});

test('a narrow window shows the whole switch and does not scroll sideways', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  for (const name of ['Windows', 'macOS']) {
    await expect(page.locator('label', { hasText: name })).toBeInViewport({ ratio: 1 });
  }
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});

test('Option fits its key when the drawing is at its smallest', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await startWith(page, progress([], ['columns', 'thumbs']));
  await page.getByText('macOS', { exact: true }).click();
  await goToLesson(page, 'modifiers');

  const label = page.locator('[data-look] span', { hasText: /^Option$/ });
  const { labelWidth, keyWidth } = await label.evaluate((element) => ({
    labelWidth: (element as HTMLElement).offsetWidth,
    keyWidth: element.parentElement!.clientWidth,
  }));
  expect(labelWidth).toBeLessThanOrEqual(keyWidth);
});

test.describe('with no choice saved', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  for (const [platform, name] of [['MacIntel', 'macOS'], ['Win32', 'Windows']] as const) {
    test(`the switch starts on the computer in use: ${name}`, async ({ page }) => {
      await page.addInitScript((value) => {
        Object.defineProperty(navigator, 'platform', { get: () => value });
      }, platform);
      await page.goto('/');
      await expect(choice(page, name)).toBeChecked();
    });
  }
});
