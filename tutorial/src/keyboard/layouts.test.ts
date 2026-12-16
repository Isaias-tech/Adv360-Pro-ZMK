import { describe, expect, test } from 'vitest';
import { keysForCharacter, matchesLayout } from './layouts.ts';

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
    ['es-mac', 'BracketLeft', 'Dead', false, true],
    ['es-mac', 'Semicolon', 'ñ', false, true],
    ['es-mac', 'Semicolon', ';', false, false],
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

describe('the Spanish layout of macOS', () => {
  const everySign = '|°1!2"3#4$5%6&7/8(9)0=\'?¿¡+*}]{[,;.:-_ñÑáéíóúüÁÉÍÓÚÜ´¨';

  test.each([...everySign])('%s is on the same key as in Windows', (character) => {
    expect(keysForCharacter(character, 'es').length).toBeGreaterThan(0);
    expect(keysForCharacter(character, 'es-mac')).toEqual(keysForCharacter(character, 'es'));
  });

  test.each([
    ['@', 'Q'],
    ['\\', 'MINUS'],
    ['~', 'SEMI'],
    ['¬', 'GRAVE'],
  ])('%s takes Option with %s', (character, key) => {
    expect(keysForCharacter(character, 'es-mac')).toEqual([{ key, level: 'option' }]);
  });
});
