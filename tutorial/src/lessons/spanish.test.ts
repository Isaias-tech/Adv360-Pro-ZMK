import { describe, expect, test } from 'vitest';
import { COMPUTERS } from '../computer/computer.ts';
import type { Computer } from '../computer/computer.ts';
import { chordsForCharacter, keyboard } from '../keyboard/index.ts';
import type { Chord, Layout } from '../keyboard/index.ts';
import { spanish } from './spanish.ts';
import { lessonExercises } from './types.ts';

const LAYOUTS: Record<Computer, Layout> = { windows: 'es', mac: 'es-mac' };

function spanishTexts(computer: Computer): string[] {
  return lessonExercises(spanish(computer)).flatMap((exercise) =>
    exercise.kind === 'text' && exercise.layout === LAYOUTS[computer] ? [exercise.expected] : [],
  );
}

describe.each(COMPUTERS)('%s', (computer) => {
  const texts = spanishTexts(computer);
  const prose = texts.filter((text) => text.length > 100).join(' ');

  test.each([...'ñáéíóúü¿¡'])('%s is typed on its own and inside prose', (character) => {
    expect(texts).toContain(character);
    expect(prose).toContain(character);
  });

  test('every question and exclamation that closes was opened', () => {
    const count = (text: string, sign: string) => text.split(sign).length - 1;
    for (const text of texts.filter((each) => each.length > 1)) {
      expect(count(text, '¿'), text).toBe(count(text, '?'));
      expect(count(text, '¡'), text).toBe(count(text, '!'));
    }
  });

  test('every exercise but the last one is in the Spanish layout of that computer', () => {
    const layouts = lessonExercises(spanish(computer)).map(({ layout }) => layout);
    expect(layouts.pop()).toBeUndefined();
    expect(new Set(layouts)).toEqual(new Set([LAYOUTS[computer]]));
  });

  test.each(['<', '>'])('%s cannot be typed in the Spanish layout', (character) => {
    expect(chordsForCharacter(keyboard, character, LAYOUTS[computer])).toEqual([]);
  });
});

test.each<[string, Chord]>([
  ['ñ', { key: 'SEMI' }],
  ['¿', { key: 'EQUAL' }],
  ['¡', { held: ['RSHFT'], key: 'EQUAL' }],
  ['?', { held: ['LSHFT'], key: 'MINUS' }],
  ['!', { held: ['RSHFT'], key: 'N1' }],
  [';', { held: ['LSHFT'], key: 'COMMA' }],
  [':', { held: ['LSHFT'], key: 'DOT' }],
  ['-', { key: 'FSLH' }],
  ['"', { held: ['RSHFT'], key: 'N2' }],
  ['(', { held: ['LSHFT'], key: 'N8' }],
  [')', { held: ['LSHFT'], key: 'N9' }],
  ['@', { held: ['RCTRL', 'LALT'], key: 'Q' }],
  ['\\', { held: ['RCTRL', 'LALT'], key: 'MINUS' }],
  ['~', { held: ['RCTRL', 'LALT'], key: 'RBKT' }],
  ['{', { key: 'SQT' }],
  ['}', { key: 'BSLH' }],
])('%s is where the lesson says', (character, chord) => {
  expect(chordsForCharacter(keyboard, character, 'es')).toEqual([chord]);
});

test.each<[string, Chord]>([
  ['ñ', { key: 'SEMI' }],
  ['¿', { key: 'EQUAL' }],
  ['?', { held: ['LSHFT'], key: 'MINUS' }],
  ['@', { held: ['LALT'], key: 'Q' }],
  ['\\', { held: ['LALT'], key: 'MINUS' }],
  ['~', { held: ['LALT'], key: 'SEMI' }],
  ['{', { key: 'SQT' }],
  ['}', { key: 'BSLH' }],
])('on a Mac, %s is where the lesson says', (character, chord) => {
  expect(chordsForCharacter(keyboard, character, 'es-mac')).toEqual([chord]);
});
