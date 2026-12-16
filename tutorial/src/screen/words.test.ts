import { describe, expect, test } from 'vitest';
import type { Computer } from '../computer/computer.ts';
import { cueChord, keyboard } from '../keyboard/index.ts';
import type { Chord } from '../keyboard/index.ts';
import { chordName, exerciseLines, mistakeWords, stepLines, stepSentence } from './words.ts';

function sentenceFor(chord: Chord, computer: Computer = 'windows'): string {
  return stepSentence(stepLines(chord, cueChord(keyboard, chord), computer));
}

describe('the words of a step', () => {
  test('name the side, the finger and the place', () => {
    expect(sentenceFor({ held: ['RCTRL'], key: 'C' })).toBe(
      'Hold right Ctrl: right thumb, above Enter. Press C: left middle finger, row below home.',
    );
  });

  test('use the names of a Mac, with a side only where there are two', () => {
    expect(sentenceFor({ held: ['LGUI', 'LALT'], key: 'L' }, 'mac')).toBe(
      'Hold Cmd: right thumb, small column, top. Hold Option: left thumb, small column, top. ' +
        'Press L: right ring finger, home row.',
    );
    expect(sentenceFor({ held: ['RCTRL'], key: 'C' }, 'mac')).toMatch(/^Hold right Control: /);
  });

  test('add the layer key', () => {
    expect(sentenceFor({ key: 'F1' })).toMatch(/^Hold Fn: right .* Press F1: left pinky finger/);
  });

  test('name a key with a job of its own by its letter', () => {
    const lines = exerciseLines(
      { id: '', ask: '', kind: 'self-check', place: 'Notepad', binding: '&macro_ver' },
      null,
      'windows',
    );
    expect(lines.map(({ verb, name }) => `${verb} ${name}`)).toEqual(['Hold Mod', 'Press V']);
  });

  test('leave the side out of the short name', () => {
    expect(chordName({ held: ['LALT', 'RCTRL'], key: 'PG_UP' }, 'windows')).toBe('Alt+Ctrl+Page Up');
    expect(chordName({ held: ['CTRL', 'SHIFT'], key: 'G' }, 'mac')).toBe('Control+Shift+G');
  });
});

const context = { computer: 'windows', layout: 'us', isFullScreen: false, text: '' } as const;

describe('the words of a mistake', () => {
  test('say which key it was and where the right one is', () => {
    expect(mistakeWords({ reason: 'wrong-key', pressed: 'BSPC', wanted: 'ENTER' }, context)).toBe(
      'That was Backspace. Enter is under your right thumb: far large key.',
    );
  });

  test('say which Ctrl to use', () => {
    expect(mistakeWords({ reason: 'wrong-side', pressed: 'LCTRL', wanted: 'RCTRL' }, context)).toBe(
      'That was the left Ctrl. Use the right one: right thumb, above Enter.',
    );
  });

  test('use the names of a Mac', () => {
    const onMac = { ...context, computer: 'mac' } as const;
    expect(mistakeWords({ reason: 'missing-modifier', pressed: 'C', wanted: 'LGUI' }, onMac)).toBe(
      'That was C alone. Hold Cmd first.',
    );
    expect(mistakeWords({ reason: 'wrong-side', pressed: 'LCTRL', wanted: 'RCTRL' }, onMac)).toMatch(
      /^That was the left Control\. Use the right one: /,
    );
  });

  test('say where Caps is', () => {
    expect(mistakeWords({ reason: 'caps-on', at: 0 }, context)).toContain(
      'Press Caps, lowest row of the left hand, to turn it off',
    );
  });

  test('say which character of which line is wrong', () => {
    const inText = (text: string, at: number) =>
      mistakeWords({ reason: 'wrong-text', at }, { ...context, text });
    expect(inText('bx', 1)).toBe(
      'Character 2 is wrong. Go back with Backspace: right thumb, near large key.',
    );
    expect(inText('left\nrix', 7)).toMatch(/^Character 3 of line 2 is wrong/);
  });

  test('in full screen, also say how to let Windows have the key', () => {
    const words = mistakeWords({ reason: 'wrong-layout', at: 0 }, { ...context, isFullScreen: true });
    expect(words).toContain('leave full screen');
  });

  test('say how to switch the layout on a Mac', () => {
    const onMac = { ...context, computer: 'mac', layout: 'es-mac' } as const;
    expect(mistakeWords({ reason: 'wrong-layout', at: 0 }, onMac)).toBe(
      'macOS is using another layout. This exercise needs the Spanish layout. ' +
        'Press Control+Space to switch, or choose it in the Input menu.',
    );
    expect(mistakeWords({ reason: 'wrong-layout', at: 0 }, context)).toBe(
      'Windows is using another layout. This exercise needs the US layout. Press Win+Space to switch.',
    );
  });

  test('name the layout that is needed', () => {
    expect(mistakeWords({ reason: 'wrong-layout', at: 0 }, { ...context, layout: 'es' })).toContain('the Spanish layout');
  });
});
