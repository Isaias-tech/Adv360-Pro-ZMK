import { expect, test } from 'vitest';
import { code, words } from './words.ts';

test('puts keys and code between the words', () => {
  expect(words`Hold ${'RCTRL'}, type ${code('()')}`).toEqual([
    'Hold ',
    { key: 'RCTRL' },
    ', type ',
    { code: '()' },
  ]);
  expect(words`Only words.`).toEqual(['Only words.']);
});
