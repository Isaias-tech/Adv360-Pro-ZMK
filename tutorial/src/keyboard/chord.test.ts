import { describe, expect, test } from 'vitest';
import { chordsForCharacter, cueBinding, cueChord } from './chord.ts';
import type { Chord } from './chord.ts';
import {
  fixtureGeometry,
  fixtureKeyboard as keyboard,
  fixtureKeymap,
} from './fixtures/keyboard.ts';
import { actionName, buildKeyboard } from './keyboard.ts';

function cues(chord: Chord, from = keyboard) {
  return cueChord(from, chord).cues.map(({ role, keys }) => ({
    role,
    keys: keys.map((key) => `${key.hand} ${actionName(key.actions[0]!, from.layers, 'windows')}`),
  }));
}

describe('cueChord', () => {
  test('shows one key to press', () => {
    expect(cues({ key: 'SPACE' })).toEqual([{ role: 'press', keys: ['left Space'] }]);
  });

  test('shows the modifier of the side asked for', () => {
    expect(cues({ held: ['RCTRL'], key: 'C' })).toEqual([
      { role: 'hold', keys: ['right Ctrl'] },
      { role: 'press', keys: ['left C'] },
    ]);
  });

  test('shows both modifiers when either side will do', () => {
    expect(cues({ held: ['CTRL'], key: 'C' })[0]).toEqual({
      role: 'hold',
      keys: ['left Ctrl', 'right Ctrl'],
    });
  });

  test('holds Fn with the hand that does not press the function key', () => {
    expect(cues({ held: ['LALT'], key: 'F4' })).toEqual([
      { role: 'hold', keys: ['left Alt'] },
      { role: 'hold', keys: ['right Fn'] },
      { role: 'press', keys: ['left 3'] },
    ]);
  });

  test('names the layer to draw', () => {
    expect(cueChord(keyboard, { key: 'A' }).layer).toBe(0);
    expect(cueChord(keyboard, { key: 'F12' }).layer).toBe(2);
  });

  test('shows the layer key to turn on for a keypad digit', () => {
    expect(cues({ key: 'KP_N7' })).toEqual([
      { role: 'toggle', keys: ['left Kp'] },
      { role: 'press', keys: ['right U'] },
    ]);
  });

  test('has no key for what the keymap no longer sends', () => {
    const without = buildKeyboard(fixtureKeymap.replaceAll('&kp CAPS', '&none'), fixtureGeometry);
    expect(cues({ key: 'CAPS' }, without)).toEqual([{ role: 'press', keys: [] }]);
  });
});

describe('cueBinding', () => {
  test('shows a key known only by its binding, with the layer key of the other hand', () => {
    const { layer, cues: found } = cueBinding(keyboard, '&macro_ver');
    expect(layer).toBe(3);
    expect(found.map(({ role, keys }) => [role, keys.map((key) => key.position)])).toEqual([
      ['hold', [7]],
      ['press', [50]],
    ]);
  });

  test('has no key for a binding the keymap does not have', () => {
    expect(cueBinding(keyboard, '&gone')).toEqual({ layer: 0, cues: [{ role: 'press', keys: [] }] });
  });
});

describe('chordsForCharacter', () => {
  test.each([
    ['a', [{ key: 'A' }]],
    ['A', [{ held: ['RSHFT'], key: 'A' }]],
    ['P', [{ held: ['LSHFT'], key: 'P' }]],
    ['+', [{ held: ['RSHFT'], key: 'EQUAL' }]],
    ['{', [{ held: ['LSHFT'], key: 'LBKT' }]],
    [' ', [{ key: 'SPACE' }]],
    ['\n', [{ key: 'ENTER' }]],
    ['\t', [{ key: 'TAB' }]],
    ['á', []],
    ['', []],
  ])('US layout: %j', (character, chords) => {
    expect(chordsForCharacter(keyboard, character, 'us')).toEqual(chords);
  });

  test.each([
    ['ñ', [{ key: 'SEMI' }]],
    ['¿', [{ key: 'EQUAL' }]],
    ['¡', [{ held: ['RSHFT'], key: 'EQUAL' }]],
    ['á', [{ key: 'LBKT' }, { key: 'A' }]],
    ['É', [{ key: 'LBKT' }, { held: ['RSHFT'], key: 'E' }]],
    ['ü', [{ held: ['LSHFT'], key: 'LBKT' }, { key: 'U' }]],
    ['@', [{ held: ['RCTRL', 'LALT'], key: 'Q' }]],
    ['^', [{ held: ['RCTRL', 'LALT'], key: 'SQT' }, { key: 'SPACE' }]],
    ['<', []],
    ['>', []],
  ])('Spanish layout: %j', (character, chords) => {
    expect(chordsForCharacter(keyboard, character, 'es')).toEqual(chords);
  });

  test('knows every printable character of the US layout', () => {
    for (let code = 0x20; code < 0x7f; code++) {
      const character = String.fromCharCode(code);
      expect(chordsForCharacter(keyboard, character, 'us'), character).toHaveLength(1);
    }
  });
});
