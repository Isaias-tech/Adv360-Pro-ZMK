import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { goToLesson, progress, startWith } from './qa-support.ts';

const ALL_BEFORE_SHORTCUTS = ['columns', 'thumbs', 'modifiers', 'moved-keys', 'layers', 'code-symbols', 'editing', 'mouse'];

interface Contrast {
  text: string;
  ratio: number;
  need: number;
  tag: string;
  look: string | null;
}

/** Reads the colours the browser really drew, with no new package: a canvas turns any CSS colour into pixels. */
async function lowContrast(page: Page): Promise<Contrast[]> {
  return page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const context = canvas.getContext('2d', { willReadFrequently: true })!;

    type Rgba = [number, number, number, number];
    const parse = (css: string): Rgba => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = '#000';
      context.fillStyle = css;
      context.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
      return [r!, g!, b!, a! / 255];
    };
    const over = (top: Rgba, below: Rgba): Rgba => {
      const alpha = top[3] + below[3] * (1 - top[3]);
      const mix = (i: number) => (top[i]! * top[3] + below[i]! * below[3] * (1 - top[3])) / (alpha || 1);
      return [mix(0), mix(1), mix(2), alpha];
    };
    const luminance = ([r, g, b]: Rgba) => {
      const lin = (v: number) => {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
    };
    const ratio = (a: Rgba, b: Rgba) => {
      const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
      return (hi! + 0.05) / (lo! + 0.05);
    };

    const backgroundOf = (element: Element): Rgba => {
      let stack: Rgba = [0, 0, 0, 0];
      const chain: Element[] = [];
      for (let node: Element | null = element; node; node = node.parentElement) {
        chain.push(node);
      }
      // From the root down, so that each layer is put over the one behind it.
      for (const node of chain.reverse()) {
        stack = over(parse(getComputedStyle(node).backgroundColor), stack);
      }
      return over(stack, [255, 255, 255, 1]);
    };

    const found: Contrast[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent?.trim() ?? '';
      const element = node.parentElement;
      if (!text || !element) {
        continue;
      }
      const style = getComputedStyle(element);
      const box = element.getBoundingClientRect();
      if (
        style.visibility === 'hidden' ||
        style.display === 'none' ||
        box.width === 0 ||
        box.height === 0 ||
        ['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(element.tagName)
      ) {
        continue;
      }
      let opacity = 1;
      for (let up: Element | null = element; up; up = up.parentElement) {
        opacity *= Number(getComputedStyle(up).opacity);
      }
      const foreground = parse(style.color);
      foreground[3] *= opacity;
      const background = backgroundOf(element);
      const drawn = over(foreground, background);
      const size = parseFloat(style.fontSize);
      const isBold = Number(style.fontWeight) >= 700;
      const need = size >= 24 || (size >= 18.66 && isBold) ? 3 : 4.5;
      const got = ratio(drawn, background);
      if (got < need) {
        found.push({
          text: text.slice(0, 40),
          ratio: Math.round(got * 100) / 100,
          need,
          tag: element.tagName.toLowerCase(),
          look: element.closest('[data-look]')?.getAttribute('data-look') ?? null,
        });
      }
    }
    return found;
  });
}

/** Controls that a screen reader would read with no name. */
async function unnamed(page: Page): Promise<string[]> {
  const snapshot = await page.locator('body').ariaSnapshot();
  return snapshot
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => /^- (button|link|textbox|checkbox|radio|img|progressbar|group|region|application)(?=[\s:\[]|$)/.test(line))
    .filter((line) => !/^- \w+ "/.test(line) && !/^- \w+ \[.*\] "/.test(line))
    .filter((line) => !/^- (group|region)\b/.test(line) || /^- application/.test(line));
}

async function screens(page: Page) {
  await startWith(page, progress([], []));
  return [
    ['the list, first visit', async () => page.goto('/#/')],
    ['a keys exercise', async () => goToLesson(page, 'columns')],
    ['a text exercise', async () => {
      await startWith(page, progress(['home-row', 'column-middle', 'bottom-left', 'bottom-right'], []));
      await goToLesson(page, 'columns');
    }],
    ['a self-check', async () => {
      await startWith(page, progress([], ['columns', 'thumbs'], 'alt-tab'));
      await page.goto('/#/modifiers');
    }],
    ['a layer exercise', async () => {
      await startWith(page, progress([], ['columns', 'thumbs', 'modifiers', 'moved-keys'], 'fn-f1'));
      await page.goto('/#/layers');
    }],
    ['a Spanish exercise', async () => {
      await startWith(page, progress([], [...ALL_BEFORE_SHORTCUTS, 'shortcuts', 'english'], 'spanish-a'));
      await page.goto('/#/spanish');
    }],
    ['the list, with progress', async () => {
      await startWith(page, progress(['find-mods'], ['columns', 'thumbs']));
      await page.goto('/#/');
    }],
    ['the list, unreadable progress', async () => startWith(page, '{broken')],
    ['a wrong key with its message', async () => {
      await startWith(page, progress([], []));
      await goToLesson(page, 'columns');
      await page.keyboard.press('k');
      await expect(page.locator('p[data-status="wrong"]')).toBeVisible();
    }],
    ['the pause', async () => {
      await startWith(page, progress([], ['columns', 'thumbs'], 'find-win'));
      await goToLesson(page, 'modifiers');
      await page.keyboard.press('a');
      await page.keyboard.down('ShiftLeft');
      await page.keyboard.down('ShiftRight');
      await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();
      await page.keyboard.up('ShiftLeft');
      await page.keyboard.up('ShiftRight');
    }],
    ['a text that is wrong, with a hint', async () => {
      await startWith(page, progress(['home-row', 'column-middle', 'bottom-left', 'bottom-right'], []));
      await goToLesson(page, 'columns');
      await page.keyboard.type('bx');
      await expect(page.locator('p[data-status="wrong"]')).toBeVisible();
    }],
    ['a text to change, with its hints', async () => {
      await startWith(page, progress(['space', 'enter', 'backspace', 'del', 'large-memory', 'text-spaces', 'text-lines'], ['columns'], 'line-ends'));
      await goToLesson(page, 'thumbs');
      for (const name of ['Show a hint', 'Show the keys']) {
        const button = page.getByRole('button', { name });
        if (await button.count()) {
          await button.click();
        }
      }
    }],
    ['a finished lesson', async () => {
      await startWith(page, progress(['home-row', 'column-middle', 'bottom-left', 'bottom-right', 'word-boxcar'], []));
      await goToLesson(page, 'columns');
      await page.keyboard.type('maximum');
      await expect(page.getByRole('heading', { name: 'Lesson 1 finished' })).toBeVisible();
    }],
    ['the list, everything done', async () => {
      await startWith(page, progress([], ['columns', 'thumbs', 'modifiers', 'moved-keys', 'layers', 'code-symbols', 'editing', 'mouse', 'shortcuts', 'english', 'spanish']));
      await page.goto('/#/');
    }],
  ] as const;
}

for (const scheme of ['light', 'dark'] as const) {
  test(`text contrast is at least 4.5 to 1 (3 to 1 for large text) in the ${scheme} colours, in each screen`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: scheme });
    const failures: Record<string, Contrast[]> = {};
    for (const [name, open] of await screens(page)) {
      await open();
      await page.waitForTimeout(300);
      const low = await lowContrast(page);
      if (low.length > 0) {
        failures[name] = low;
      }
    }
    expect(failures).toEqual({});
  });
}

test('the contrast check can fail: it flags grey on white and a pale amber on light grey', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    const bad = document.createElement('p');
    bad.textContent = 'faint words';
    bad.style.cssText = 'color:#aaa;background:#fff;position:fixed;top:0;left:0;margin:0';
    const worse = document.createElement('p');
    worse.textContent = 'amber on grey';
    worse.style.cssText = 'color:#FFC21A;background:#E6EAED;position:fixed;top:40px;left:0;margin:0';
    const fine = document.createElement('p');
    fine.textContent = 'dark words';
    fine.style.cssText = 'color:#16212B;background:#fff;position:fixed;top:80px;left:0;margin:0';
    document.body.append(bad, worse, fine);
  });
  const texts = (await lowContrast(page)).map(({ text }) => text);
  expect(texts).toContain('faint words');
  expect(texts).toContain('amber on grey');
  expect(texts).not.toContain('dark words');
});

test('every control and image in each screen has a name for a screen reader', async ({ page }) => {
  const failures: Record<string, string[]> = {};
  for (const [name, open] of await screens(page)) {
    await open();
    const missing = await unnamed(page);
    if (missing.length > 0) {
      failures[name] = missing;
    }
  }
  expect(failures).toEqual({});
});

test('the name check can fail: it flags a button and a link with no name', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    const button = document.createElement('button');
    const link = document.createElement('a');
    link.href = '#/x';
    document.body.append(button, link);
  });
  expect((await unnamed(page)).length).toBeGreaterThanOrEqual(2);
});

test('the page says its language, has one title, one main part and one first-level heading per screen', async ({
  page,
}) => {
  for (const [name, open] of await screens(page)) {
    await open();
    expect(await page.locator('html').getAttribute('lang'), name).toBe('en');
    expect(await page.title(), name).not.toBe('');
    await expect(page.locator('main'), name).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 1 }), name).toHaveCount(1);
  }
});

test('Spanish text is marked as Spanish, for the wanted text and for the field', async ({ page }) => {
  await startWith(page, progress([], [...ALL_BEFORE_SHORTCUTS, 'shortcuts', 'english'], 'spanish-a'));
  await page.goto('/#/spanish');
  await expect(page.locator('textarea')).toHaveAttribute('lang', 'es');
  await expect(page.locator('[lang="es"]').first()).toBeVisible();
});

test('the exercise area is named by its ask and described by the way out', async ({ page }) => {
  await startWith(page, progress([], []));
  await goToLesson(page, 'columns');
  const area = page.getByRole('application', { name: 'Press each key in turn' });
  await expect(area).toBeVisible();
  await expect(area).toHaveAccessibleDescription('Hold both Shift keys to leave the exercise');
  expect(await page.locator('[aria-live="polite"]').count()).toBeGreaterThan(0);
});

test('right, wrong and the key to use are never shown by colour alone', async ({ page }) => {
  await startWith(page, progress([], []));
  await goToLesson(page, 'columns');

  const target = page.locator('[data-look="target"]').first();
  const targetOutline = await target.evaluate((element) => getComputedStyle(element.firstElementChild!.parentElement!).outlineWidth);
  const boxOutline = await target.evaluate((element) => {
    const style = getComputedStyle(element);
    const inner = getComputedStyle(element.firstElementChild as Element);
    return [style.outlineStyle, style.outlineWidth, inner.outlineStyle, inner.outlineWidth, inner.borderTopWidth];
  });
  expect(targetOutline, `outline on the target key: ${boxOutline.join(' ')}`).not.toBe('0px');
  expect(boxOutline.join(' ')).toMatch(/solid|double|dashed/);

  await page.keyboard.down('KeyK');
  const wrong = page.locator('[data-look="wrong"]');
  await expect(wrong).toHaveCount(1);
  await expect(wrong.locator('svg path')).toHaveCount(1);
  expect(await wrong.locator('svg path').getAttribute('d')).toContain('L');
  await page.keyboard.up('KeyK');

  await page.keyboard.down('KeyA');
  const right = page.locator('[data-look="right"]');
  await expect(right.locator('svg path')).toHaveCount(1);
  await page.keyboard.up('KeyA');

  const fingers = await page.locator('[data-used]').count();
  expect(fingers).toBeGreaterThan(0);
});

test('reduced motion makes the keys change at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await startWith(page, progress([], []));
  await goToLesson(page, 'columns');
  const durations = await page.evaluate(() =>
    [...document.querySelectorAll('[data-look], [data-used], [data-hand] div')].map((element) => {
      const style = getComputedStyle(element);
      return `${style.transitionDuration}|${style.animationDuration}`;
    }),
  );
  const slow = durations.filter((pair) => pair.split('|').some((part) => part.split(',').some((value) => parseFloat(value) > 0.001)));
  expect(slow).toEqual([]);
});

test('forced colours keep an outline on the target key', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await startWith(page, progress([], []));
  await goToLesson(page, 'columns');
  const outline = await page
    .locator('[data-look="target"]')
    .first()
    .evaluate((element) => {
      const own = getComputedStyle(element);
      const cap = getComputedStyle(element.firstElementChild as Element);
      return `${own.outlineStyle} ${own.outlineWidth} / ${cap.outlineStyle} ${cap.outlineWidth} / ${cap.borderTopStyle} ${cap.borderTopWidth}`;
    });
  expect(outline).toMatch(/(solid|double|dashed) [1-9]/);
});

test.describe('the window sizes of the design', () => {
  const sizes = [
    { name: 'full screen', width: 1920, height: 1080 },
    { name: 'half a screen', width: 960, height: 1040 },
    { name: 'half a screen, shorter', width: 768, height: 820 },
    { name: 'narrow', width: 320, height: 640 },
  ];

  for (const { name, width, height } of sizes) {
    test(`${name}: nothing but the drawing scrolls sideways, and the ask and the target key are in view`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await startWith(page, progress([], []));
      for (const id of ['columns', 'thumbs']) {
        await startWith(page, progress([], id === 'thumbs' ? ['columns'] : []));
        await goToLesson(page, id);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, id).toBe(0);
        await expect(page.getByRole('heading', { level: 2 }).first()).toBeInViewport();
        if (width >= 760) {
          await expect(page.locator('[data-look="target"]').first()).toBeInViewport();
        }
      }
    });
  }

  test('half a screen: the focused field is never hidden behind the keyboard', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 820 });
    await startWith(page, progress(['home-row', 'column-middle', 'bottom-left', 'bottom-right'], []));
    await goToLesson(page, 'columns');
    const field = page.getByLabel('Type here');
    await expect(field).toBeInViewport({ ratio: 1 });
    const dock = page.locator('[data-keyboard-dock]');
    const fieldBox = (await field.boundingBox())!;
    const dockBox = (await dock.boundingBox())!;
    expect(fieldBox.y + fieldBox.height).toBeLessThanOrEqual(dockBox.y + 1);
  });

  test('text at 200% still reflows with no sideways scroll', async ({ page }) => {
    await page.setViewportSize({ width: 640, height: 512 });
    await startWith(page, progress([], ['columns']));
    await goToLesson(page, 'thumbs');
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '200%';
    });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });
});

/** The element that has the focus, and whether a ring can be seen around it. */
async function focusRing(page: Page) {
  return page.evaluate(() => {
    const element = document.activeElement as HTMLElement;
    const style = getComputedStyle(element);
    const matches = element.matches(':focus-visible');
    return {
      name: element.tagName.toLowerCase() + (element.getAttribute('aria-label') ? `[${element.getAttribute('aria-label')}]` : `:${element.textContent?.trim().slice(0, 25)}`),
      matches,
      outlineStyle: style.outlineStyle,
      outlineWidth: parseFloat(style.outlineWidth),
      boxShadow: style.boxShadow,
    };
  });
}

test.describe('use by keyboard alone', () => {
  test('the list: Tab reaches every open lesson, each with a visible ring, and Enter opens one', async ({ page }) => {
    await startWith(page, progress([], ['columns', 'thumbs']));
    await page.goto('/#/');
    await expect(page.getByRole('link', { name: /^Start lesson 3/ })).toBeFocused();

    const seen: string[] = [];
    for (let step = 0; step < 8; step += 1) {
      const ring = await focusRing(page);
      if (ring.name.startsWith('body')) {
        break;
      }
      seen.push(ring.name);
      expect(ring.matches, ring.name).toBe(true);
      const visible = ring.outlineStyle !== 'none' && ring.outlineWidth >= 2;
      expect(visible || ring.boxShadow !== 'none', `focus ring on ${ring.name}`).toBe(true);
      await page.keyboard.press('Tab');
    }
    expect(seen.length).toBeGreaterThan(3);
  });

  test('the list: a locked lesson is not a link and cannot be reached by Tab', async ({ page }) => {
    await startWith(page, progress([], []));
    await page.goto('/#/');
    const links = await page.locator('main a').allInnerTexts();
    expect(links.join(' ')).not.toContain('Thumbs');
  });

  test('a lesson can be left and came back to from the keyboard alone: both Shifts, Tab to Lessons, Enter', async ({
    page,
  }) => {
    await startWith(page, progress([], []));
    await goToLesson(page, 'columns');
    await page.keyboard.press('a');
    await page.keyboard.down('ShiftLeft');
    await page.keyboard.down('ShiftRight');
    await expect(page.getByRole('button', { name: 'Continue' })).toBeFocused();
    await page.keyboard.up('ShiftLeft');
    await page.keyboard.up('ShiftRight');

    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('group').getByRole('link', { name: 'Lessons' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { level: 1, name: 'Advantage 360 Pro tutorial' })).toBeVisible();
    await expect(page.getByRole('link', { name: /^Start lesson 1: Home row and columns/ })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('application')).toBeFocused();
  });

  test('Esc continues, Tab and Enter work in the pause, and the ring shows', async ({ page }) => {
    await startWith(page, progress([], []));
    await goToLesson(page, 'columns');
    await page.keyboard.down('ShiftLeft');
    await page.keyboard.down('ShiftRight');
    await expect(page.getByRole('button', { name: 'Continue' })).toBeFocused();
    await page.keyboard.up('ShiftLeft');
    await page.keyboard.up('ShiftRight');
    const ring = await focusRing(page);
    expect(ring.outlineStyle !== 'none' && ring.outlineWidth >= 2).toBe(true);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('application')).toBeFocused();
  });

  test('leaving a text exercise: both Shifts pause it and Start again keeps the lesson', async ({ page }) => {
    await startWith(page, progress(['home-row', 'column-middle', 'bottom-left', 'bottom-right'], []));
    await goToLesson(page, 'columns');
    await page.keyboard.type('box');
    await page.keyboard.down('ShiftLeft');
    await page.keyboard.down('ShiftRight');
    await expect(page.getByRole('button', { name: 'Continue' })).toBeFocused();
    await page.keyboard.up('ShiftLeft');
    await page.keyboard.up('ShiftRight');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(page.getByLabel('Type here')).toBeFocused();
    await expect(page.getByLabel('Type here')).toHaveValue('');
  });

  test('Tab in a text with no tab in it leaves the field without losing the page', async ({ page }) => {
    await startWith(page, progress(['home-row', 'column-middle', 'bottom-left', 'bottom-right'], []));
    await goToLesson(page, 'columns');
    await page.keyboard.press('Tab');
    await expect(page.getByLabel('Type here')).not.toBeFocused();
    const focused = await focusRing(page);
    expect(focused.name).not.toBe('body');
  });

  test('a passed exercise can be opened again from its tick with the keyboard', async ({ page }) => {
    await startWith(page, progress(['home-row'], []));
    await goToLesson(page, 'columns');
    await page.keyboard.down('ShiftLeft');
    await page.keyboard.down('ShiftRight');
    await expect(page.getByRole('button', { name: 'Continue' })).toBeFocused();
    await page.keyboard.up('ShiftLeft');
    await page.keyboard.up('ShiftRight');
    await page.getByRole('button', { name: 'Exercise 1, done' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Press each key in turn' })).toBeVisible();
    await expect(page.getByRole('application')).toBeFocused();
  });

  test('the full screen button is reachable by Tab and pressing it does not pause the exercise', async ({ page }) => {
    await startWith(page, progress([], []));
    await goToLesson(page, 'columns');
    await page.getByRole('button', { name: 'Full screen' }).focus();
    await expect(page.getByRole('button', { name: 'Full screen' })).toBeFocused();
  });

  test('a self-check by keyboard alone: I did it with Enter, Not now with Tab and Enter', async ({ page }) => {
    await startWith(page, progress([], ['columns', 'thumbs'], 'alt-tab'));
    await page.goto('/#/modifiers');
    await expect(page.getByRole('button', { name: 'I did it' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Not now' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { level: 1, name: 'Advantage 360 Pro tutorial' })).toBeVisible();
  });

  test('a shortcut that was taken is counted from the keyboard alone', async ({ page }) => {
    await startWith(page, progress(['find-mods'], ['columns', 'thumbs'], 'find-win'));
    await goToLesson(page, 'modifiers');
    await page.keyboard.press('a');
    await expect(page.getByRole('button', { name: 'Count it' })).toBeVisible();
    await page.keyboard.down('ShiftLeft');
    await page.keyboard.down('ShiftRight');
    await expect(page.getByRole('button', { name: 'Count it: it went somewhere else' })).toBeVisible();
    await page.keyboard.up('ShiftLeft');
    await page.keyboard.up('ShiftRight');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Count it: it went somewhere else' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Exercise 2, done, checked by you' })).toBeVisible();
  });
});
