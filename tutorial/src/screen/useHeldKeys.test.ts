import { describe, expect, test } from 'vitest';
import type { Computer } from '../computer/computer.ts';
import { heldAfterPress, releaseIsPress, stillHeld } from './useHeldKeys.ts';

const noModifiers = { ctrlKey: false, altKey: false, shiftKey: false, metaKey: false };

const cmdReleased = { ...noModifiers, code: 'MetaLeft' };

test('on a Mac, letting go of Cmd lets go of the letter whose release never came', () => {
  expect(stillHeld(['MetaLeft', 'KeyC'], cmdReleased, 'mac')).toEqual([]);
});

test('on a Mac, so does any event that shows Cmd is up', () => {
  const nextKey = { ...noModifiers, code: 'KeyA' };
  expect(stillHeld(['MetaLeft', 'KeyC'], nextKey, 'mac')).toEqual([]);
});

test('on a Mac, a letter that was down before Cmd is let go too', () => {
  expect(stillHeld(['KeyS', 'MetaLeft', 'KeyC'], cmdReleased, 'mac')).toEqual([]);
});

test('on a Mac, the other modifiers stay down', () => {
  const event = { ...cmdReleased, shiftKey: true };
  expect(stillHeld(['MetaLeft', 'ShiftRight', 'KeyZ'], event, 'mac')).toEqual(['ShiftRight']);
});

test('on a Mac, nothing is let go while Cmd stays down', () => {
  const nextKey = { ...noModifiers, metaKey: true, code: 'KeyV' };
  expect(stillHeld(['MetaLeft', 'KeyC'], nextKey, 'mac')).toEqual(['MetaLeft', 'KeyC']);
});

test('in Windows, the letter waits for its own release', () => {
  expect(stillHeld(['MetaLeft', 'KeyD'], cmdReleased, 'windows')).toEqual(['KeyD']);
});

test.each<Computer>(['windows', 'mac'])('on %s, a release without Cmd lets go of that key only', (computer) => {
  const event = { ...noModifiers, ctrlKey: true, code: 'KeyC' };
  expect(stillHeld(['ControlLeft', 'KeyC', 'KeyV'], event, computer)).toEqual(['ControlLeft', 'KeyV']);
});

describe('Caps, which a Mac reports as a press when it goes on and as a release when it goes off', () => {
  const caps = { ...noModifiers, code: 'CapsLock' };

  test('on a Mac it is never left held', () => {
    expect(heldAfterPress([], caps, 'mac')).toEqual([]);
    expect(heldAfterPress(['ShiftLeft'], { ...caps, shiftKey: true }, 'mac')).toEqual(['ShiftLeft']);
  });

  test('on a Mac its release counts as a press too', () => {
    expect(releaseIsPress('CapsLock', 'mac')).toBe(true);
  });

  test('in Windows it is held until its release, like any key', () => {
    expect(heldAfterPress([], caps, 'windows')).toEqual(['CapsLock']);
    expect(releaseIsPress('CapsLock', 'windows')).toBe(false);
  });

  test('every other key is held on both', () => {
    expect(heldAfterPress([], { ...noModifiers, code: 'KeyA' }, 'mac')).toEqual(['KeyA']);
    expect(releaseIsPress('KeyA', 'mac')).toBe(false);
  });
});
