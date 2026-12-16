import { describe, expect, test } from 'vitest';
import type {
  Exercise,
  KeysExercise,
  MouseExercise,
  SelfCheckExercise,
  TextExercise,
  VimExercise,
} from '../lessons/types.ts';
import { judge, startExercise } from './judge.ts';
import type { PracticeInput } from './judge.ts';

const base = { id: 'test', ask: '' };

function press(code: string, ...held: string[]): PracticeInput {
  return { type: 'press', code, held };
}

function typed(text: string): PracticeInput {
  return { type: 'text', text };
}

const confirm: PracticeInput = { type: 'confirm' };

function after(exercise: Exercise, ...inputs: PracticeInput[]) {
  return inputs.reduce((state, input) => judge(exercise, state, input), startExercise(exercise));
}

describe('keys', () => {
  const twoKeys: KeysExercise = { ...base, kind: 'keys', steps: [{ key: 'SPACE' }, { key: 'F' }] };
  const rightCtrlC: KeysExercise = { ...base, kind: 'keys', steps: [{ held: ['RCTRL'], key: 'C' }] };
  const eitherCtrlC: KeysExercise = { ...base, kind: 'keys', steps: [{ held: ['CTRL'], key: 'C' }] };

  test('waits for each key in turn, then passes', () => {
    expect(after(twoKeys)).toMatchObject({ status: 'waiting', done: 0, passedBy: null });
    expect(after(twoKeys, press('Space'))).toMatchObject({ status: 'waiting', done: 1 });
    expect(after(twoKeys, press('Space'), press('KeyF'))).toMatchObject({
      status: 'passed',
      done: 2,
      passedBy: 'page',
    });
  });

  test('keeps its place on a wrong key, and says which was pressed and which is wanted', () => {
    expect(after(twoKeys, press('Space'), press('KeyG'))).toMatchObject({
      status: 'wrong',
      done: 1,
      mistake: { reason: 'wrong-key', wanted: 'F', pressed: 'G' },
    });
  });

  test('goes on from a wrong key with the right one', () => {
    expect(after(twoKeys, press('KeyG'), press('Space'))).toMatchObject({
      status: 'waiting',
      done: 1,
      mistake: null,
    });
  });

  test('tells a key it does not know from a wrong one', () => {
    expect(after(twoKeys, press('IntlBackslash')).mistake).toEqual({
      reason: 'unknown-key',
      wanted: 'SPACE',
    });
  });

  test('says that Keypad is on, unless a keypad key is wanted', () => {
    expect(after(twoKeys, press('Numpad4')).mistake).toEqual({ reason: 'keypad-on', pressed: 'KP_N4' });
    const seven: KeysExercise = { ...base, kind: 'keys', steps: [{ key: 'KP_N7' }] };
    expect(after(seven, press('Numpad4')).mistake).toMatchObject({ reason: 'wrong-key' });
    expect(after(seven, press('Numpad7')).status).toBe('passed');
  });

  test('takes a key while the one before is still down', () => {
    expect(after(twoKeys, press('Space'), press('KeyF', 'Space')).status).toBe('passed');
  });

  test('passes the right Ctrl and refuses the left', () => {
    expect(after(rightCtrlC, press('KeyC', 'ControlRight')).status).toBe('passed');
    expect(after(rightCtrlC, press('KeyC', 'ControlLeft'))).toMatchObject({
      status: 'wrong',
      mistake: { reason: 'wrong-side', wanted: 'RCTRL', pressed: 'LCTRL' },
    });
  });

  test('takes both sides when the side does not matter', () => {
    expect(after(eitherCtrlC, press('KeyC', 'ControlRight')).status).toBe('passed');
    expect(after(eitherCtrlC, press('KeyC', 'ControlLeft')).status).toBe('passed');
  });

  test('refuses a missing and an extra modifier', () => {
    expect(after(eitherCtrlC, press('KeyC')).mistake).toEqual({
      reason: 'missing-modifier',
      wanted: 'CTRL',
      pressed: 'C',
    });
    expect(after(eitherCtrlC, press('KeyC', 'ControlLeft', 'AltLeft')).mistake).toEqual({
      reason: 'extra-modifier',
      pressed: 'LALT',
    });
    expect(after(twoKeys, press('Space', 'ShiftLeft')).mistake).toEqual({
      reason: 'extra-modifier',
      pressed: 'LSHFT',
    });
  });

  test('does not judge a modifier on its way to a chord', () => {
    expect(after(rightCtrlC, press('ControlLeft'))).toEqual(startExercise(rightCtrlC));
  });

  test('judges a modifier asked for by itself, with its side', () => {
    const leftCtrl: KeysExercise = { ...base, kind: 'keys', steps: [{ key: 'LCTRL' }] };
    expect(after(leftCtrl, press('ControlLeft')).status).toBe('passed');
    expect(after(leftCtrl, press('ControlRight')).mistake).toEqual({
      reason: 'wrong-side',
      wanted: 'LCTRL',
      pressed: 'RCTRL',
    });
    expect(after(leftCtrl, press('KeyC')).mistake).toEqual({
      reason: 'wrong-key',
      wanted: 'LCTRL',
      pressed: 'C',
    });
  });

  test('takes modifiers asked for together in any order', () => {
    const ctrlAlt: KeysExercise = { ...base, kind: 'keys', steps: [{ held: ['RCTRL'], key: 'LALT' }] };
    expect(after(ctrlAlt, press('ControlRight')).status).toBe('waiting');
    expect(after(ctrlAlt, press('AltLeft', 'ControlRight')).status).toBe('passed');
    expect(after(ctrlAlt, press('AltLeft'), press('ControlRight', 'AltLeft')).status).toBe('passed');
    expect(after(ctrlAlt, press('ShiftLeft')).mistake).toMatchObject({ reason: 'extra-modifier' });
  });

  test('takes a confirmation only where something else can take the keys', () => {
    expect(after(twoKeys, confirm)).toEqual(startExercise(twoKeys));
    expect(after({ ...twoKeys, canBeTaken: true }, confirm)).toMatchObject({
      status: 'passed',
      passedBy: 'self',
    });
  });

  test('ignores everything once passed', () => {
    const passed = after(twoKeys, press('Space'), press('KeyF'));
    expect(judge(twoKeys, passed, press('KeyG'))).toBe(passed);
  });
});

describe('text', () => {
  const spanish: TextExercise = { ...base, kind: 'text', layout: 'es', expected: 'más' };
  const english: TextExercise = { ...base, kind: 'text', expected: 'it;s' };

  test('passes when the whole text is there', () => {
    expect(after(spanish, typed('m'))).toMatchObject({ status: 'waiting', text: 'm' });
    expect(after(spanish, typed('m'), typed('má'), typed('más')).status).toBe('passed');
  });

  test('says where the text goes wrong, and goes on once corrected', () => {
    expect(after(spanish, typed('mas'))).toMatchObject({
      status: 'wrong',
      text: 'mas',
      mistake: { reason: 'wrong-text', at: 1 },
    });
    expect(after(spanish, typed('mas'), typed('m'))).toMatchObject({ status: 'waiting', mistake: null });
  });

  test('takes an accented letter made of two characters, and Windows line endings', () => {
    const lines: TextExercise = { ...base, kind: 'text', expected: 'a\nb' };
    expect(after(spanish, typed('más')).status).toBe('passed');
    expect(after(lines, typed('a\r\nb')).status).toBe('passed');
  });

  test('remembers an accent until the next change, and only for a text', () => {
    const accent: PracticeInput = { type: 'accent' };
    expect(after(spanish, typed('m'), accent)).toMatchObject({ status: 'waiting', accentPending: true });
    expect(after(spanish, typed('m'), accent, typed('má')).accentPending).toBe(false);
    const key: KeysExercise = { ...base, kind: 'keys', steps: [{ key: 'A' }] };
    expect(after(key, accent)).toEqual(startExercise(key));
  });

  test('says that Caps is on when only the case is wrong', () => {
    expect(after(english, { type: 'text', text: 'I', capsLock: true }).mistake).toEqual({
      reason: 'caps-on',
      at: 0,
    });
    expect(after(english, typed('I')).mistake).toMatchObject({ reason: 'wrong-text' });
    expect(after(english, { type: 'text', text: 'O', capsLock: true }).mistake).toMatchObject({
      reason: 'wrong-text',
    });
  });

  test('says that Windows uses another layout when a key types another character', () => {
    const lastKey = { code: 'Semicolon', character: 'ñ', shift: false };
    expect(after(english, { type: 'text', text: 'itñ', lastKey }).mistake).toEqual({
      reason: 'wrong-layout',
      at: 2,
    });
  });

  test('says that Keypad is on when the wrong character came from it', () => {
    const lastKey = { code: 'Numpad5', character: '5', shift: false };
    expect(after(english, { type: 'text', text: '5', lastKey }).mistake).toEqual({
      reason: 'keypad-on',
      pressed: 'KP_N5',
    });
  });

  test('starts from a given text and judges only the result', () => {
    const change: TextExercise = { ...base, kind: 'text', start: 'one two', expected: 'two' };
    expect(startExercise(change).text).toBe('one two');
    expect(after(change, typed('two one'))).toMatchObject({ status: 'waiting', mistake: null });
    expect(after(change, typed('two')).status).toBe('passed');
  });

  test('ignores key presses and confirmations', () => {
    expect(after(spanish, press('KeyX'), confirm)).toEqual(startExercise(spanish));
  });
});

describe('vim', () => {
  const vim: VimExercise = { ...base, kind: 'vim', hint: 'x', solution: ['x'], start: 'tthe\n', expected: 'the\n' };

  test('passes by the resulting text, once back in normal mode', () => {
    expect(startExercise(vim).text).toBe('tthe\n');
    expect(after(vim, { type: 'vim', text: 'he\n', mode: 'normal' }).status).toBe('waiting');
    expect(after(vim, { type: 'vim', text: 'the\n', mode: 'insert' })).toMatchObject({
      status: 'waiting',
      text: 'the\n',
    });
    expect(after(vim, { type: 'vim', text: 'the\n', mode: 'visual' }).status).toBe('waiting');
    expect(after(vim, { type: 'vim', text: 'the\n', mode: 'normal' })).toMatchObject({
      status: 'passed',
      passedBy: 'page',
    });
  });

  test('waits for the command when one is asked for', () => {
    const write: VimExercise = { ...vim, finish: 'write' };
    const input = { type: 'vim', text: 'the\n', mode: 'normal' } as const;
    expect(after(write, input).status).toBe('waiting');
    expect(after(write, { ...input, commands: ['quit'] }).status).toBe('waiting');
    expect(after(write, { ...input, commands: ['write', 'quit'] }).status).toBe('passed');
    expect(after(write, { ...input, text: 'tthe\n', commands: ['write'] }).status).toBe('waiting');
  });
});

describe('mouse', () => {
  const pan: MouseExercise = { ...base, kind: 'mouse', held: ['SPACE'], action: 'drag' };

  test('passes only for the action with the key held', () => {
    expect(after(pan, { type: 'mouse', action: 'drag', held: ['Space'] }).status).toBe('passed');
    expect(after(pan, { type: 'mouse', action: 'drag', held: [] })).toMatchObject({
      status: 'wrong',
      mistake: { reason: 'missing-modifier', wanted: 'SPACE', pressed: null },
    });
    expect(after(pan, { type: 'mouse', action: 'click', held: ['Space'] }).mistake).toEqual({
      reason: 'wrong-action',
      wanted: 'drag',
      done: 'click',
    });
  });

  test('refuses Space when only Alt is asked for', () => {
    const duplicate: MouseExercise = { ...base, kind: 'mouse', held: ['LALT'], action: 'drag' };
    const input: PracticeInput = { type: 'mouse', action: 'drag', held: ['AltLeft', 'Space'] };
    expect(after(duplicate, input).mistake).toEqual({ reason: 'extra-modifier', pressed: 'SPACE' });
  });
});

describe('self-check', () => {
  const selfCheck: SelfCheckExercise = { ...base, kind: 'self-check', place: 'Windows' };

  test('passes by confirmation, and by its chord when it has one', () => {
    expect(after(selfCheck, press('KeyA')).status).toBe('waiting');
    expect(after(selfCheck, confirm)).toMatchObject({ status: 'passed', passedBy: 'self' });
    const altTab: SelfCheckExercise = { ...selfCheck, chord: { held: ['LALT'], key: 'TAB' } };
    expect(after(altTab, press('Tab', 'AltLeft'))).toMatchObject({ status: 'passed', passedBy: 'page' });
  });
});
