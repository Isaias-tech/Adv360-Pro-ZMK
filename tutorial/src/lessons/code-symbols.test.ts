import { expect, test } from 'vitest';
import { codeSymbols } from './code-symbols.ts';
import { lessonExercises } from './types.ts';

test('the lesson on code symbols has every sign of the US layout', () => {
  const typed = lessonExercises(codeSymbols)
    .map((exercise) => (exercise.kind === 'text' ? exercise.expected : ''))
    .join('');
  const signs = [...'`~!@#$%^&*()-_=+[]{}\\|;:\'",<.>/?'];
  expect(signs.filter((sign) => !typed.includes(sign))).toEqual([]);
});
