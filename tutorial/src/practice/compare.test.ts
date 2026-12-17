import { describe, expect, test } from 'vitest';
import { differingLines, firstDifference } from './compare.ts';

describe('firstDifference', () => {
  test.each([
    ['', '', null],
    ['abc', 'abc', null],
    ['abx', 'abc', 2],
    ['ab', 'abc', 2],
    ['abcd', 'abc', 3],
  ])('%j against %j: %j', (text, expected, at) => {
    expect(firstDifference(text, expected)).toBe(at);
  });
});

describe('differingLines', () => {
  test.each([
    ['a\nb', 'a\nb', [], []],
    ['a\nx\nc', 'a\nb\nc', [2], [2]],
    ['a\nextra\nb\nc', 'a\nb\nc', [2], []],
    ['b\nc', 'a\nb\nc', [], [1]],
    ['', 'a', [1], [1]],
  ])('%j against %j', (text, expected, inText, inExpected) => {
    expect(differingLines(text, expected)).toEqual({ text: inText, expected: inExpected });
  });
});
