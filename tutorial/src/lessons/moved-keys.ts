import type { Computer } from '../computer/computer.ts';
import { holding, keys } from './steps.ts';
import { withHelp } from './text-help.ts';
import type { Lesson } from './types.ts';
import { code, words } from './words.ts';

export const movedKeys = (computer: Computer): Lesson => ({
  id: 'moved-keys',
  track: 'main',
  title: 'Moved keys and arrows',
  needs: 'modifiers',
  finishedApart: computer === 'mac',
  outcome: 'You find the arrows, the brackets and Esc without looking for them.',
  parts: [
    {
      heading: 'Two arrows for each hand',
      text: [
        words`The arrows are in two pairs. ${'LEFT'} and ${'RIGHT'} are under your left hand, ${'UP'} and ${'DOWN'} under your right. They are in the lowest row, one row below the letters.`,
        words`Curl a finger down to them and come back. Your hands stay where they are.`,
      ],
      statements: [
        { key: 'LEFT', hand: 'left', finger: 'middle', place: 'lowest row' },
        { key: 'RIGHT', hand: 'left', finger: 'index', place: 'lowest row' },
        { key: 'UP', hand: 'right', finger: 'index', place: 'lowest row' },
        { key: 'DOWN', hand: 'right', finger: 'middle', place: 'lowest row' },
      ],
      exercises: [
        {
          id: 'arrows-left-right',
          kind: 'keys',
          ask: 'Left and Right, left hand',
          steps: keys('LEFT', 'RIGHT', 'LEFT', 'RIGHT'),
        },
        {
          id: 'arrows-up-down',
          kind: 'keys',
          ask: 'Up and Down, right hand',
          steps: keys('UP', 'DOWN', 'UP', 'DOWN'),
        },
        {
          id: 'arrows-home-row',
          kind: 'keys',
          ask: 'Go down to an arrow and come back',
          steps: keys('D', 'LEFT', 'D', 'F', 'RIGHT', 'F', 'J', 'UP', 'J', 'K', 'DOWN', 'K'),
        },
        {
          id: 'arrows-memory',
          kind: 'keys',
          ask: 'All four arrows',
          cue: 'from-memory',
          steps: keys('LEFT', 'UP', 'RIGHT', 'DOWN', 'DOWN', 'LEFT', 'UP', 'RIGHT'),
        },
        withHelp(
          computer,
          {
            id: 'arrows-edit',
            kind: 'text',
            ask: 'Make each line end in a comma',
            start: 'red\ngreen\nblue,',
            cursor: 3,
            expected: 'red,\ngreen,\nblue,',
          },
          {
            windows: {
              hint: 'Type the comma, then Down and End.',
              solution: 'Comma, Down, End, comma.',
            },
            mac: {
              hint: 'Type the comma, then Down and Cmd+Right.',
              solution: 'Comma, Down, Cmd+Right, comma.',
            },
          },
        ),
      ],
    },
    {
      heading: 'Esc and Caps',
      text: [
        words`${'ESC'} is in the number row, left of ${'N1'}, where the backtick usually is. Your little finger goes up two rows for it and comes back to ${'A'}. That will matter in Vim.`,
        words`${'CAPS'} is beside ${'A'}, where it usually is. If your text comes out in capitals, that is the key to press again.`,
      ],
      statements: [
        { key: 'ESC', hand: 'left', finger: 'pinky', place: 'number row' },
        { key: 'N1', hand: 'left', finger: 'pinky', place: 'number row' },
        { key: 'A', hand: 'left', finger: 'pinky', place: 'home row' },
        { key: 'CAPS', hand: 'left', finger: 'pinky', place: 'home row' },
      ],
      exercises: [
        {
          id: 'esc',
          kind: 'keys',
          ask: 'Esc and back to A',
          note: 'Tap it. In full screen, holding Esc leaves full screen.',
          steps: keys('ESC', 'A', 'ESC', 'A'),
        },
        {
          id: 'caps',
          kind: 'keys',
          ask: 'Press Caps twice: on, then off',
          steps: keys('CAPS', 'CAPS'),
        },
      ],
    },
    {
      heading: 'Equals and backtick',
      text: [
        words`${'EQUAL'} is in the lowest row, beside ${'LEFT'}, under your left ring finger. On most keyboards it is at the right end of the number row, so this one takes a few days.`,
        words`${'GRAVE'} is beside it, under your left little finger. Hold the right ${'RSHFT'} to make them ${code('+')} and ${code('~')}.`,
      ],
      statements: [
        { key: 'EQUAL', hand: 'left', finger: 'ring', place: 'lowest row' },
        { key: 'GRAVE', hand: 'left', finger: 'pinky', place: 'lowest row' },
      ],
      exercises: [
        {
          id: 'equal',
          kind: 'keys',
          ask: 'The key below X',
          steps: keys('X', 'EQUAL', 'X', 'EQUAL'),
        },
        {
          id: 'grave',
          kind: 'keys',
          ask: 'The key below Z',
          steps: keys('Z', 'GRAVE', 'Z', 'GRAVE'),
        },
        {
          id: 'equal-grave-shift',
          kind: 'keys',
          ask: 'The same two with Shift',
          steps: holding(['RSHFT'], 'EQUAL', 'GRAVE', 'EQUAL', 'GRAVE'),
        },
        { id: 'equal-text', kind: 'text', ask: 'Type the two lines', expected: 'x = 1\nx += 1' },
        { id: 'grave-text', kind: 'text', ask: 'Type the line', expected: 'run `npm test` in ~/app' },
      ],
    },
    {
      heading: 'Brackets',
      text: [
        words`${'LBKT'} and ${'RBKT'} are in the lowest row of the right hand, beside ${'DOWN'}. The ring finger opens, the little finger closes.`,
        words`With the left ${'LSHFT'} they are the braces: ${code('{')} and ${code('}')}.`,
      ],
      statements: [
        { key: 'LBKT', hand: 'right', finger: 'ring', place: 'lowest row' },
        { key: 'RBKT', hand: 'right', finger: 'pinky', place: 'lowest row' },
      ],
      exercises: [
        {
          id: 'brackets',
          kind: 'keys',
          ask: 'Open and close',
          steps: keys('LBKT', 'RBKT', 'LBKT', 'RBKT'),
        },
        {
          id: 'braces',
          kind: 'keys',
          ask: 'Open and close, with the left Shift',
          steps: holding(['LSHFT'], 'LBKT', 'RBKT', 'LBKT', 'RBKT'),
        },
        {
          id: 'brackets-text',
          kind: 'text',
          ask: 'Type the two lines',
          expected: 'list = [1, 2, 3]\nuser = { id: 7 }',
        },
      ],
    },
    {
      heading: 'All of them',
      text: [
        words`These keys are the ones your hands will look for in the old place. Go slowly: a key found slowly the right way is learnt sooner than one found fast with a look.`,
      ],
      exercises: [
        {
          id: 'moved-memory',
          kind: 'keys',
          ask: 'The keys of this lesson',
          cue: 'from-memory',
          steps: keys('ESC', 'LEFT', 'LBKT', 'EQUAL', 'UP', 'GRAVE', 'RBKT', 'DOWN', 'RIGHT', 'ESC'),
        },
        {
          id: 'moved-text',
          kind: 'text',
          ask: 'Type the three lines',
          expected: 'row = list[0]\ncell = { row }\nname = `cell`',
        },
      ],
    },
  ],
});
