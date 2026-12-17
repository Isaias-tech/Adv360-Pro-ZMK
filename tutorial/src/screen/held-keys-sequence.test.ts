import { describe, expect, test } from 'vitest';
import type { Computer } from '../computer/computer.ts';
import { lessonsFor } from '../lessons/index.ts';
import { lessonExercises } from '../lessons/types.ts';
import { judge, startExercise } from '../practice/index.ts';
import { heldAfterPress, stillHeld } from './useHeldKeys.ts';

/**
 * What the page keeps as "held" over a whole run of events, as a Mac delivers them: the release of a
 * key let go under Cmd never arrives. The unit tests of `useHeldKeys` look at one event each.
 */

type Event = { type: 'down' | 'up'; code: string; lost?: boolean };

const MODIFIER_OF = {
  MetaLeft: 'metaKey',
  ControlLeft: 'ctrlKey',
  ControlRight: 'ctrlKey',
  AltLeft: 'altKey',
  ShiftLeft: 'shiftKey',
  ShiftRight: 'shiftKey',
} as const;

const down = (code: string): Event => ({ type: 'down', code });
const up = (code: string): Event => ({ type: 'up', code });
/** A release that the browser never reports. */
const lostUp = (code: string): Event => ({ type: 'up', code, lost: true });

/** The keys the page holds after each event, and what the page was told for each press. */
function run(computer: Computer, events: Event[]) {
  let held: readonly string[] = [];
  const physical = new Set<string>();
  const pressed: { code: string; held: readonly string[] }[] = [];
  const heldAfter: (readonly string[])[] = [];

  for (const { type, code, lost } of events) {
    if (type === 'down') {
      physical.add(code);
    } else {
      physical.delete(code);
    }
    if (lost) {
      heldAfter.push(held);
      continue;
    }
    const flags = { ctrlKey: false, altKey: false, shiftKey: false, metaKey: false };
    for (const key of physical) {
      const flag = MODIFIER_OF[key as keyof typeof MODIFIER_OF];
      if (flag) {
        flags[flag] = true;
      }
    }
    const event = { ...flags, code };
    if (type === 'down') {
      pressed.push({ code, held });
      held = heldAfterPress(held, event, computer);
    } else {
      held = stillHeld(held, event, computer);
    }
    heldAfter.push(held);
  }
  return { held, heldAfter, pressed };
}

describe('on a Mac', () => {
  test('Cmd+C with the release of C lost: nothing is held after Cmd', () => {
    const { held } = run('mac', [down('MetaLeft'), down('KeyC'), lostUp('KeyC'), up('MetaLeft')]);
    expect(held).toEqual([]);
  });

  test('a whole run of Cmd shortcuts without letting go of Cmd, then Cmd: nothing is held', () => {
    const letters = ['KeyA', 'KeyC', 'KeyX', 'KeyV', 'KeyZ', 'KeyS'];
    const events = [down('MetaLeft'), ...letters.flatMap((code) => [down(code), lostUp(code)])];
    const { held } = run('mac', [...events, up('MetaLeft')]);
    expect(held).toEqual([]);
  });

  test('Cmd+Shift+Z, Cmd let go first: Shift stays held until its own release', () => {
    const { heldAfter } = run('mac', [
      down('MetaLeft'),
      down('ShiftRight'),
      down('KeyZ'),
      lostUp('KeyZ'),
      up('MetaLeft'),
      up('ShiftRight'),
    ]);
    expect(heldAfter.at(-2)).toEqual(['ShiftRight']);
    expect(heldAfter.at(-1)).toEqual([]);
  });

  test('Cmd+Option+L, with the release of L lost and Option let go before Cmd', () => {
    const { held } = run('mac', [
      down('MetaLeft'),
      down('AltLeft'),
      down('KeyL'),
      lostUp('KeyL'),
      up('AltLeft'),
      up('MetaLeft'),
    ]);
    expect(held).toEqual([]);
  });

  test('a letter pressed after Cmd was let go is held until its own release', () => {
    const { heldAfter } = run('mac', [down('MetaLeft'), down('KeyC'), lostUp('KeyC'), up('MetaLeft'), down('KeyK')]);
    expect(heldAfter.at(-1)).toEqual(['KeyK']);
  });

  test('Caps turned on, then off: it is never held', () => {
    const { heldAfter } = run('mac', [down('CapsLock'), up('CapsLock')]);
    expect(heldAfter).toEqual([[], []]);
  });

  test('Caps pressed in the middle of Shift+letter leaves only Shift', () => {
    const { heldAfter } = run('mac', [down('ShiftLeft'), down('CapsLock'), up('CapsLock')]);
    expect(heldAfter.at(-1)).toEqual(['ShiftLeft']);
  });

  test('the exercise "Cmd, letters on the left" is passed by keeping Cmd down all the way', () => {
    const exercise = lessonExercises(lessonsFor('mac').find(({ id }) => id === 'modifiers')!).find(
      ({ id }) => id === 'mac-cmd-left',
    )!;
    const letters = ['KeyA', 'KeyC', 'KeyX', 'KeyV', 'KeyZ', 'KeyS'];
    const events = [down('MetaLeft'), ...letters.flatMap((code) => [down(code), lostUp(code)])];
    const { pressed } = run('mac', events);

    let state = startExercise(exercise);
    for (const press of pressed.filter(({ code }) => code !== 'MetaLeft')) {
      state = judge(exercise, state, { type: 'press', code: press.code, held: press.held });
      expect(state.status, press.code).not.toBe('wrong');
    }
    expect(state.status).toBe('passed');
  });
});

describe('in Windows', () => {
  test('a letter keeps being held until its own release, also after Win', () => {
    const { heldAfter } = run('windows', [down('MetaLeft'), down('KeyD'), up('MetaLeft'), up('KeyD')]);
    expect(heldAfter.at(-2)).toEqual(['KeyD']);
    expect(heldAfter.at(-1)).toEqual([]);
  });

  test('Caps is held like any other key, from its press to its release', () => {
    const { heldAfter } = run('windows', [down('CapsLock'), up('CapsLock')]);
    expect(heldAfter).toEqual([['CapsLock'], []]);
  });
});
