import { describe, expect, test } from 'vitest';
import { cueChord, keyboard } from '../keyboard/index.ts';
import type { Chord } from '../keyboard/index.ts';
import { chordName, exerciseLines, mistakeWords, stepLines, stepSentence } from './words.ts';

function sentenceFor(chord: Chord): string {
  return stepSentence(stepLines(chord, cueChord(keyboard, chord)));
}

describe('the words of a step', () => {
  test('name the side, the finger and the place', () => {
    expect(sentenceFor({ held: ['RCTRL'], key: 'C' })).toBe(
      'Hold right Ctrl: right thumb, above Enter. Press C: left middle finger, row below home.',
    );
  });

  test('add the layer key', () => {
    expect(sentenceFor({ key: 'F1' })).toMatch(/^Hold Fn: right .* Press F1: left pinky finger/);
  });

  test('name a key with a job of its own by its letter', () => {
    const lines = exerciseLines(
      { id: '', ask: '', kind: 'self-check', place: 'Notepad', binding: '&macro_ver' },
      null,
    );
    expect(lines.map(({ verb, name }) => `${verb} ${name}`)).toEqual(['Hold Mod', 'Press V']);
  });

  test('leave the side out of the short name', () => {
    expect(chordName({ held: ['LALT', 'RCTRL'], key: 'PG_UP' })).toBe('Alt+Ctrl+Page Up');
  });
});

const context = { layout: 'us', isFullScreen: false, text: '' } as const;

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

  test('name the layout that is needed', () => {
    expect(mistakeWords({ reason: 'wrong-layout', at: 0 }, { ...context, layout: 'es' })).toContain('the Spanish layout');
  });
});
