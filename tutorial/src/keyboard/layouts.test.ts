import { describe, expect, test } from 'vitest';
import { matchesLayout } from './layouts.ts';

describe('matchesLayout', () => {
  test.each([
    ['us', 'Semicolon', ';', false, true],
    ['us', 'Semicolon', 'ñ', false, false],
    ['us', 'Equal', '+', true, true],
    ['us', 'Equal', '¡', true, false],
    ['us', 'BracketLeft', 'Dead', false, false],
    ['es', 'BracketLeft', 'Dead', false, true],
    ['es', 'BracketLeft', '[', false, false],
    ['es', 'Semicolon', 'ñ', false, true],
    ['es', 'KeyA', 'á', false, true],
    ['es', 'KeyU', 'Ü', true, true],
    ['es', 'Space', '´', false, true],
    ['es', 'KeyN', 'ñ', false, false],
    ['es', 'Semicolon', 'á', false, false],
  ] as const)('%s: %s typing %s (Shift %s) gives %s', (layout, code, character, shift, matches) => {
    expect(matchesLayout({ code, character, shift }, layout)).toBe(matches);
  });

  test('is not misled by Caps, or by keys that type nothing', () => {
    expect(matchesLayout({ code: 'KeyA', character: 'A', shift: false }, 'us')).toBe(true);
    expect(matchesLayout({ code: 'Enter', character: 'Enter', shift: false }, 'us')).toBe(true);
    expect(matchesLayout({ code: 'F1', character: 'F1', shift: false }, 'us')).toBe(true);
    expect(matchesLayout({ code: 'Numpad4', character: '4', shift: false }, 'us')).toBe(true);
    expect(matchesLayout({ code: 'IntlBackslash', character: '<', shift: false }, 'es')).toBe(true);
  });
});
