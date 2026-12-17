import { describe, expect, test } from 'vitest';
import { keyLabel, keyName } from './keys.ts';

describe('the name of a key', () => {
  test.each([
    ['LCTRL', 'Ctrl', 'Control'],
    ['RCTRL', 'Ctrl', 'Control'],
    ['LALT', 'Alt', 'Option'],
    ['LGUI', 'Win', 'Cmd'],
    ['LSHFT', 'Shift', 'Shift'],
    ['BSPC', 'Backspace', 'Backspace'],
    ['ENTER', 'Enter', 'Enter'],
  ] as const)('%s is %s in Windows and %s on a Mac', (key, windows, mac) => {
    expect(keyName(key, 'windows')).toBe(windows);
    expect(keyName(key, 'mac')).toBe(mac);
  });
});

describe('the label on a key', () => {
  test.each([
    ['LCTRL', 'Ctrl', 'Ctrl'],
    ['LALT', 'Alt', 'Option'],
    ['LGUI', 'Win', 'Cmd'],
    ['BSPC', 'Bksp', 'Bksp'],
  ] as const)('%s is %s in Windows and %s on a Mac', (key, windows, mac) => {
    expect(keyLabel(key, 'windows')).toBe(windows);
    expect(keyLabel(key, 'mac')).toBe(mac);
  });
});
