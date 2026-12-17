import { expect, test } from 'vitest';
import { firstChord } from './firstChord.ts';

test.each([
  ['dw', { key: 'D' }],
  ['<C-v>jj', { held: ['CTRL'], key: 'V' }],
  ['<Esc>u', { key: 'ESC' }],
  ['2w', { key: 'N2' }],
])('%s starts with its first key', (command, chord) => {
  expect(firstChord([command, 'x'])).toEqual(chord);
});

test('a capital needs Shift, and an unknown key is not shown', () => {
  expect(firstChord(['A;'])?.held).toHaveLength(1);
  expect(firstChord(['<F99>'])).toBeNull();
  expect(firstChord([])).toBeNull();
});
