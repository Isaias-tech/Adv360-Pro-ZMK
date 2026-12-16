import { describe, expect, test } from 'vitest';
import { COMPUTERS } from '../../computer/computer.ts';
import type { Computer } from '../../computer/computer.ts';
import { chordsForCharacter, cueChord, isKeyName, keyboard } from '../../keyboard/index.ts';
import type { Chord } from '../../keyboard/index.ts';
import { lessonsFor } from '../index.ts';
import { lessonExercises } from '../types.ts';
import type { SelfCheckStep, VimExercise } from '../types.ts';
import { NAMED_KEYS, splitKeys } from './notation.ts';
import { SYSTEM_VIMRC, practiceFolder } from './practice-folder.ts';
import { paragraph } from './text.ts';


/** The chord for one press in Vim's notation. */
function chordFor(press: string): Chord | undefined {
  const named = Object.entries(NAMED_KEYS).find(([name]) => name === press);
  if (named) {
    return { key: named[1] };
  }
  const letter = press.match(/^<C-(.)>$/)?.[1]?.toUpperCase();
  if (letter) {
    return isKeyName(letter) ? { held: ['CTRL'], key: letter } : undefined;
  }
  return chordsForCharacter(keyboard, press, 'us')[0];
}

describe('splitKeys', () => {
  test('takes named keys and Ctrl chords as one press', () => {
    expect(splitKeys('ciwab<Esc>')).toEqual(['c', 'i', 'w', 'a', 'b', '<Esc>']);
    expect(splitKeys('<C-v>4j<CR>')).toEqual(['<C-v>', '4', 'j', '<CR>']);
  });

  test('leaves every other < as it is', () => {
    expect(splitKeys('\\<a\\>')).toEqual(['\\', '<', 'a', '\\', '>']);
    expect(splitKeys('<td>')).toEqual(['<', 't', 'd', '>']);
  });

  test('gives nothing for no keys', () => {
    expect(splitKeys('')).toEqual([]);
  });
});

describe('paragraph', () => {
  test('marks code and keys', () => {
    expect(paragraph('Press `dw` or [ESC].')).toEqual([
      'Press ',
      { code: 'dw' },
      ' or ',
      { key: 'ESC' },
      '.',
    ]);
  });

  test('refuses a key that does not exist', () => {
    expect(() => paragraph('Press [NOKEY].')).toThrow('NOKEY');
  });
});

test('a practice folder is made fresh, below the temporary folder only', () => {
  const [enter] = practiceFolder('demo', { 'src/a.ts': ['a'] }).split('\n');
  expect(enter).toBe(
    'cd /tmp && rm -rf /tmp/vim-course/demo && ' +
      'mkdir -p /tmp/vim-course/demo /tmp/vim-course/demo/src && cd /tmp/vim-course/demo',
  );
});

describe.each(COMPUTERS)('%s', (computer) => {
  const chapters = lessonsFor(computer).filter(({ track }) => track === 'vim');
  const exercises = chapters.flatMap(lessonExercises);
  const vimExercises = exercises.filter((each): each is VimExercise => each.kind === 'vim');

  test('there are ten chapters, and each one needs the one before', () => {
    expect(chapters).toHaveLength(10);
    chapters.forEach(({ id, needs }, index) => {
      expect(needs, id).toBe(chapters[index - 1]?.id ?? 'shortcuts');
    });
  });

  test('every chapter shows its keys, but the last one shows none', () => {
    const last = chapters.at(-1);
    for (const { id, keyTable = [] } of chapters) {
      expect(keyTable.length > 0, id).toBe(id !== last?.id);
    }
    for (const exercise of last ? lessonExercises(last) : []) {
      if (exercise.kind === 'vim') {
        expect(exercise.hidesSolution, exercise.id).toBe(true);
      }
    }
  });

  test('the last chapter names only chapters that exist', () => {
    const ids = chapters.map(({ id }) => id);
    expect(ids).toEqual(expect.arrayContaining(chapters.at(-1)?.usesChapters ?? ['missing']));
  });

  test.each(vimExercises.map((each) => [each.id, each] as const))(
    'the solution of %s can be pressed on this keyboard',
    (_, { solution }) => {
      expect(solution.length).toBeGreaterThan(0);
      for (const press of solution.flatMap(splitKeys)) {
        const chord = chordFor(press);
        expect(chord, press).toBeDefined();
        for (const { keys } of chord ? cueChord(keyboard, chord).cues : []) {
          expect(keys.length, press).toBeGreaterThan(0);
        }
      }
    },
  );

  test("no task starts Vim with the owner's settings or leaves a history", () => {
    const steps = exercises.flatMap((each): SelfCheckStep[] =>
      each.kind === 'self-check' ? (each.steps ?? []) : [],
    );
    const starts = steps.flatMap((step) =>
      'command' in step && step.command.startsWith('vim') ? [step.command] : [],
    );
    expect(starts.length).toBeGreaterThan(0);
    for (const command of starts) {
      const settings = command.match(/^vim -u (\S+) -i NONE /)?.[1];
      expect(['course.vimrc', 'my.vimrc', SYSTEM_VIMRC[computer]], command).toContain(settings);
    }
  });
});

test('on a Mac, only what is read changes: the commands and the solutions stay', () => {
  const doneIn = (computer: Computer) =>
    lessonsFor(computer)
      .filter(({ track }) => track === 'vim')
      .flatMap(lessonExercises)
      .filter(({ id }) => id !== 'vim-git-settings' && id !== 'mac-vim-system-settings')
      .map((each) => [
        each.id,
        each.kind === 'vim' ? each.solution : [],
        each.kind === 'self-check' ? each.steps?.filter((step) => 'command' in step) : [],
      ]);
  expect(doneIn('mac')).toEqual(doneIn('windows'));
});

test('on a Mac, Ctrl inside Vim is called Control, and the place is Terminal', () => {
  const registers = lessonsFor('mac').find(({ id }) => id === 'vim-registers')!;
  const numbers = lessonExercises(registers).find(({ id }) => id === 'vim-numbers') as VimExercise;
  expect(numbers.hint).toContain('100 and Control+A once');
  const places = lessonsFor('mac')
    .filter(({ track }) => track === 'vim')
    .flatMap(lessonExercises)
    .flatMap((each) => (each.kind === 'self-check' ? [each.place] : []));
  expect(new Set(places)).toEqual(new Set(['Vim in Terminal']));
});
