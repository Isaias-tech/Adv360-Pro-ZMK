import { describe, expect, test } from 'vitest';
import { chordsForCharacter, keyboard } from '../keyboard/index.ts';
import type { Chord } from '../keyboard/index.ts';
import { spanish } from './spanish.ts';
import { lessonExercises } from './types.ts';

const texts = lessonExercises(spanish).flatMap((exercise) =>
  exercise.kind === 'text' && exercise.layout === 'es' ? [exercise.expected] : [],
);
const prose = texts.filter((text) => text.length > 100).join(' ');

describe.each([...'ñáéíóúü¿¡'])('%s', (character) => {
  test('is typed on its own and inside prose', () => {
    expect(texts).toContain(character);
    expect(prose).toContain(character);
  });
});

test('every question and exclamation that closes was opened', () => {
  const count = (text: string, sign: string) => text.split(sign).length - 1;
  for (const text of texts.filter((each) => each.length > 1)) {
    expect(count(text, '¿'), text).toBe(count(text, '?'));
    expect(count(text, '¡'), text).toBe(count(text, '!'));
  }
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

test.each(['<', '>'])('%s cannot be typed in the Spanish layout', (character) => {
  expect(chordsForCharacter(keyboard, character, 'es')).toEqual([]);
});
