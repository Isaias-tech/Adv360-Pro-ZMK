import { forComputer } from '../computer/computer.ts';
import type { Computer } from '../computer/computer.ts';
import { keys } from './steps.ts';
import { withHelp } from './text-help.ts';
import type { Lesson } from './types.ts';
import { words } from './words.ts';

export const thumbs = (computer: Computer): Lesson => ({
  id: 'thumbs',
  track: 'main',
  title: 'Thumbs',
  needs: 'columns',
  finishedApart: computer === 'mac',
  outcome: 'Your thumbs now do work that your little fingers used to do.',
  parts: [
    {
      heading: 'Near and far',
      text: [
        [
          'Each thumb has two large keys. Near is the one closer to your palm. Left hand: ',
          { key: 'SPACE' },
          ' is near, ',
          { key: 'DEL' },
          ' is far. Right hand: ',
          { key: 'BSPC' },
          ' is near, ',
          { key: 'ENTER' },
          ' is far. Rest your left thumb on ',
          { key: 'SPACE' },
          ' and your right thumb on ',
          { key: 'BSPC' },
          '.',
        ],
      ],
      statements: [
        { key: 'SPACE', hand: 'left', finger: 'thumb', place: 'near large key' },
        { key: 'DEL', hand: 'left', finger: 'thumb', place: 'far large key' },
        { key: 'BSPC', hand: 'right', finger: 'thumb', place: 'near large key' },
        { key: 'ENTER', hand: 'right', finger: 'thumb', place: 'far large key' },
      ],
      exercises: [
        {
          id: 'space',
          kind: 'keys',
          ask: 'Press Space three times',
          steps: keys('SPACE', 'SPACE', 'SPACE'),
        },
        {
          id: 'enter',
          kind: 'keys',
          ask: 'Enter, then Space',
          steps: keys('ENTER', 'SPACE', 'ENTER', 'SPACE'),
        },
        {
          id: 'backspace',
          kind: 'keys',
          ask: 'Near and far, right thumb',
          steps: keys('BSPC', 'ENTER', 'BSPC', 'ENTER'),
        },
        {
          id: 'del',
          kind: 'keys',
          ask: 'Near and far, left thumb',
          steps: keys('DEL', 'SPACE', 'DEL', 'SPACE'),
        },
        {
          id: 'large-memory',
          kind: 'keys',
          ask: 'The four large keys',
          cue: 'from-memory',
          steps: keys('SPACE', 'ENTER', 'DEL', 'BSPC', 'ENTER', 'SPACE', 'BSPC', 'DEL'),
        },
        {
          id: 'text-spaces',
          kind: 'text',
          ask: 'Type the line',
          expected: 'one thumb for every space',
        },
        {
          id: 'text-lines',
          kind: 'text',
          ask: 'Type the three lines',
          expected: 'left is space\nright is enter\nboth are thumbs',
        },
      ],
    },
    {
      heading: 'Two ways to delete',
      text: [
        [
          { key: 'BSPC' },
          ' removes what is before the cursor. ',
          { key: 'DEL' },
          ' removes what is after it. Both are under a thumb, so use the one that saves you moving ' +
            'the cursor.',
        ],
      ],
      exercises: [
        {
          id: 'delete-before',
          kind: 'text',
          ask: 'Remove the extra letters with Backspace',
          start: 'thumbsss',
          expected: 'thumbs',
        },
        {
          id: 'delete-after',
          kind: 'text',
          ask: 'Remove the extra letters with Del',
          start: 'xxxspace',
          cursor: 0,
          expected: 'space',
        },
      ],
    },
    {
      heading: 'The small thumb keys',
      text: [
        [
          'Beside the large keys is a column of small ones. Left hand, from the top: ',
          { key: 'LALT' },
          ', ',
          { key: 'HOME' },
          ', ',
          { key: 'END' },
          '. Right hand, from the top: ',
          { key: 'LGUI' },
          ', ',
          { key: 'PG_UP' },
          ', ',
          { key: 'PG_DN' },
          '. Above ',
          { key: 'DEL' },
          ' and above ',
          { key: 'ENTER' },
          ' there is a ',
          { key: 'LCTRL' },
          '. Here you use ',
          { key: 'HOME' },
          ', ',
          { key: 'END' },
          ', ',
          { key: 'PG_UP' },
          ' and ',
          { key: 'PG_DN' },
          '.',
        ],
        ...forComputer(computer, {
          windows: [],
          mac: [
            words`On a Mac, ${'HOME'} and ${'END'} scroll to the start and the end of the whole text, and the cursor stays where it was. For the start and the end of a line, hold ${'LGUI'} with your right thumb and press ${'LEFT'} or ${'RIGHT'}, in the lowest row of your left hand.`,
          ],
        }),
      ],
      statements: [
        { key: 'LALT', hand: 'left', finger: 'thumb', place: 'small column, top' },
        { key: 'HOME', hand: 'left', finger: 'thumb', place: 'small column, middle' },
        { key: 'END', hand: 'left', finger: 'thumb', place: 'small column, bottom' },
        { key: 'LGUI', hand: 'right', finger: 'thumb', place: 'small column, top' },
        { key: 'PG_UP', hand: 'right', finger: 'thumb', place: 'small column, middle' },
        { key: 'PG_DN', hand: 'right', finger: 'thumb', place: 'small column, bottom' },
        { key: 'LCTRL', hand: 'left', finger: 'thumb', place: 'above Del' },
        { key: 'RCTRL', hand: 'right', finger: 'thumb', place: 'above Enter' },
      ],
      exercises: [
        {
          id: 'home-end',
          kind: 'keys',
          ask: forComputer(computer, {
            windows: 'Start of line, end of line',
            mac: 'Start of the text, end of the text',
          }),
          steps: keys('HOME', 'END', 'HOME', 'END'),
        },
        {
          id: 'page-keys',
          kind: 'keys',
          ask: 'One page up, one page down',
          steps: keys('PG_UP', 'PG_DN', 'PG_UP', 'PG_DN'),
        },
        withHelp(
          computer,
          {
            id: 'line-ends',
            kind: 'text',
            ask: 'Comment the line, then close it',
            start: 'const total = 10',
            expected: '// const total = 10;',
          },
          {
            windows: { hint: 'Home, then two slashes and a space. End, then the semicolon.' },
            mac: { hint: 'Cmd+Left, then two slashes and a space. Cmd+Right, then the semicolon.' },
          },
        ),
        {
          id: 'thumbs-memory',
          kind: 'keys',
          ask: 'All eight keys',
          cue: 'from-memory',
          steps: keys('END', 'SPACE', 'PG_DN', 'ENTER', 'HOME', 'DEL', 'PG_UP', 'BSPC'),
        },
        {
          id: 'thumbs-text',
          kind: 'text',
          ask: 'Type the three lines',
          expected: 'if the list is empty\nreturn zero\nelse count the items',
        },
      ],
    },
  ],
});
