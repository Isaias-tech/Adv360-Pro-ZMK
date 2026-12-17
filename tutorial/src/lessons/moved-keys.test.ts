import { expect, test } from 'vitest';
import { COMPUTERS } from '../computer/computer.ts';
import type { KeyName } from '../keyboard/index.ts';
import { columns } from './columns.ts';
import { movedKeys } from './moved-keys.ts';
import { lessonExercises } from './types.ts';

test.each(COMPUTERS)('%s: every key of the lesson has an exercise that shows it', (computer) => {
  const shown = lessonExercises(movedKeys(computer)).flatMap((exercise) =>
    exercise.kind === 'keys' && exercise.cue !== 'from-memory'
      ? exercise.steps.map(({ key }) => key)
      : [],
  );
  const taught: KeyName[] = [
    'LEFT', 'RIGHT', 'UP', 'DOWN', 'LBKT', 'RBKT', 'GRAVE', 'CAPS', 'EQUAL', 'ESC',
  ];
  expect(shown).toEqual(expect.arrayContaining(taught));
});

test.each(COMPUTERS)('%s: it is longer than the home row lesson', (computer) => {
  expect(lessonExercises(movedKeys(computer)).length).toBeGreaterThan(lessonExercises(columns).length);
});
