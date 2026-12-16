import { describe, expect, test } from 'vitest';
import {
  fixtureGeometry as geometry,
  fixtureKeyboard as keyboard,
  fixtureKeymap as keymapText,
} from './fixtures/keyboard.ts';
import { actionName, actionOnLayer, buildKeyboard, findKeys, keyFace } from './keyboard.ts';
import type { KeyName } from './keys.ts';
import type { Layout } from './layouts.ts';

describe('buildKeyboard', () => {
  test('has 76 keys, each with a position, a finger and an action on every layer', () => {
    expect(keyboard.keys).toHaveLength(76);
    expect(keyboard.layers.map((layer) => layer.name)).toEqual(['Base', 'Kp', 'Fn', 'Mod']);
    for (const key of keyboard.keys) {
      expect(Object.keys(key.actions)).toEqual(['0', '1', '2', '3']);
    }
  });

  test('puts the size and the rotation of a thumb key in its box', () => {
    const [enter] = findKeys(keyboard, 'ENTER', 0);
    expect(enter?.box).toEqual({
      x: 10.25, y: 5, width: 1, height: 2, rotation: -15, rotationX: 12.75, rotationY: 4,
    });
    const [a] = findKeys(keyboard, 'A', 0);
    expect(a?.box).toEqual({
      x: 1.25, y: 2.25, width: 1, height: 1, rotation: 0, rotationX: 0, rotationY: 0,
    });
  });

  test.each([
    ['A', 'left', 'pinky'],
    ['F', 'left', 'index'],
    ['B', 'left', 'index'],
    ['N', 'right', 'index'],
    ['SEMI', 'right', 'pinky'],
    ['LEFT', 'left', 'middle'],
    ['DOWN', 'right', 'middle'],
    ['LCTRL', 'left', 'thumb'],
    ['DEL', 'left', 'thumb'],
    ['LGUI', 'right', 'thumb'],
    ['PG_DN', 'right', 'thumb'],
    ['RSHFT', 'right', 'pinky'],
  ] as const)('gives %s to the %s %s', (name, hand, finger) => {
    const [key] = findKeys(keyboard, name, 0);
    expect(key).toMatchObject({ hand, finger });
  });

  test('keeps each hand on its own half', () => {
    for (const key of keyboard.keys) {
      expect(key.hand, `key ${key.position}`).toBe(key.box.x < 9 ? 'left' : 'right');
    }
  });

  test.each([
    ['SPACE', 'near large key'],
    ['DEL', 'far large key'],
    ['BSPC', 'near large key'],
    ['RCTRL', 'above Enter'],
    ['LCTRL', 'above Del'],
    ['LALT', 'small column, top'],
    ['PG_UP', 'small column, middle'],
    ['END', 'small column, bottom'],
    ['N5', 'number row'],
    ['B', 'row below home'],
    ['CAPS', 'lowest row'],
  ] as const)('says where %s is: %s', (name, place) => {
    expect(findKeys(keyboard, name, 0)[0]?.place).toBe(place);
  });

  test('follows a key changed in the keymap', () => {
    const changed = buildKeyboard(keymapText.replace('&kp SPACE', '&kp ENTER'), geometry);
    const [space] = findKeys(keyboard, 'SPACE', 0);
    expect(changed.keys[space!.position]?.actions[0]).toEqual({ kind: 'key', key: 'ENTER' });
  });

  test('stops at a layer without 76 keys and names it', () => {
    const short = keymapText.replace('&kp F12', '');
    expect(() => buildKeyboard(short, geometry)).toThrow(
      'Layer "Fn" in config/adv360.keymap has 75 bindings, but the keyboard has 76 keys.',
    );
  });

  test('stops when the geometry does not have 76 keys', () => {
    expect(() => buildKeyboard(keymapText, geometry.slice(1))).toThrow(
      'config/info.json has 75 key positions, but the keyboard has 76 keys.',
    );
  });
});

describe('actionOnLayer', () => {
  const [tab] = findKeys(keyboard, 'TAB', 0);

  test('looks through a transparent key to the base layer', () => {
    expect(actionOnLayer(tab!, 2)).toEqual({ kind: 'key', key: 'TAB' });
  });

  test('gives the key of the layer itself when it has one', () => {
    expect(actionOnLayer(findKeys(keyboard, 'EQUAL', 0)[0]!, 2)).toEqual({ kind: 'key', key: 'F1' });
  });
});

describe('actionName', () => {
  test.each([
    [{ kind: 'key', key: 'PG_UP' }, 'Page Up'],
    [{ kind: 'hold-layer', layer: 2 }, 'Fn'],
    [{ kind: 'toggle-layer', layer: 9 }, 'Layer 9'],
    [{ kind: 'nothing' }, ''],
    [{ kind: 'transparent' }, ''],
    [{ kind: 'other', raw: '&macro_ver' }, 'Version'],
    [{ kind: 'other', raw: '&something NEW' }, '&something NEW'],
  ] as const)('%j is named "%s"', (action, label) => {
    expect(actionName(action, keyboard.layers, 'windows')).toBe(label);
  });
});

describe('keyFace', () => {
  function face(name: KeyName, layer = 0, layout: Layout = 'us') {
    const [key] = findKeys(keyboard, name, 0);
    const { label, shiftedLabel } = keyFace(keyboard, key!, layer, 'windows', layout);
    return [label, shiftedLabel];
  }

  test('shows both signs, a letter once, and a short label for a word', () => {
    expect(face('EQUAL')).toEqual(['=', '+']);
    expect(face('A')).toEqual(['A', null]);
    expect(face('PG_UP')).toEqual(['PgUp', null]);
    expect(face('SPACE')).toEqual(['Space', null]);
  });

  test('shows the name of the key on the computer', () => {
    const [win] = findKeys(keyboard, 'LGUI', 0);
    expect(keyFace(keyboard, win!, 0, 'windows').label).toBe('Win');
    expect(keyFace(keyboard, win!, 0, 'mac').label).toBe('Cmd');
  });

  test('shows the layer asked for', () => {
    expect(face('EQUAL', 2)).toEqual(['F1', null]);
    expect(face('BSPC', 1)).toEqual(['0', null]);
  });

  test('shows what the Spanish layout types, with an accent over a dotted circle', () => {
    expect(face('SEMI', 0, 'es')).toEqual(['Ñ', null]);
    expect(face('EQUAL', 0, 'es')).toEqual(['¿', '¡']);
    expect(face('LBKT', 0, 'es')).toEqual(['◌\u0301', '◌\u0308']);
  });

  test('marks the bootloader, Bluetooth and Studio keys, and no other', () => {
    const marked = keyboard.keys
      .map((key) => keyFace(keyboard, key, 3, 'windows'))
      .filter((each) => each.neverPress)
      .map((each) => each.label);
    expect(marked).toEqual([
      'BT 1', 'BT 2', 'BT 3', 'BT 4', 'BT 5', 'Boot', 'Boot', 'Studio', 'BT clear',
    ]);
  });
});
