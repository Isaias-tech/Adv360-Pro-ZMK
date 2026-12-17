import { keys } from './steps.ts';
import type { Lesson } from './types.ts';

export const columns: Lesson = {
  id: 'columns',
  track: 'main',
  title: 'Home row and columns',
  needs: null,
  outcome: 'Your fingers now go straight up and down.',
  parts: [
    {
      heading: 'Straight columns',
      text: [
        [
          'Your fingers rest where they always have: ',
          { key: 'A' },
          ' ',
          { key: 'S' },
          ' ',
          { key: 'D' },
          ' ',
          { key: 'F' },
          ' and ',
          { key: 'J' },
          ' ',
          { key: 'K' },
          ' ',
          { key: 'L' },
          ' ',
          { key: 'SEMI' },
          '. The rest is different. The keys stand in straight columns, so each finger moves up and ' +
            'down, not sideways. The row below home is where you will miss first.',
        ],
      ],
      statements: [
        { key: 'A', hand: 'left', finger: 'pinky', place: 'home row' },
        { key: 'S', hand: 'left', finger: 'ring', place: 'home row' },
        { key: 'D', hand: 'left', finger: 'middle', place: 'home row' },
        { key: 'F', hand: 'left', finger: 'index', place: 'home row' },
        { key: 'J', hand: 'right', finger: 'index', place: 'home row' },
        { key: 'K', hand: 'right', finger: 'middle', place: 'home row' },
        { key: 'L', hand: 'right', finger: 'ring', place: 'home row' },
        { key: 'SEMI', hand: 'right', finger: 'pinky', place: 'home row' },
        { key: 'E', hand: 'left', finger: 'middle', place: 'row above home' },
        { key: 'C', hand: 'left', finger: 'middle', place: 'row below home' },
      ],
      exercises: [
        {
          id: 'home-row',
          kind: 'keys',
          ask: 'Press each key in turn',
          steps: keys('A', 'S', 'D', 'F', 'J', 'K', 'L', 'SEMI'),
        },
        {
          id: 'column-middle',
          kind: 'keys',
          ask: 'Stay in the column of D',
          steps: keys('D', 'E', 'D', 'C', 'D'),
        },
        {
          id: 'bottom-left',
          kind: 'keys',
          ask: 'Row below home, left hand',
          steps: keys('Z', 'X', 'C', 'V', 'B'),
        },
        {
          id: 'bottom-right',
          kind: 'keys',
          ask: 'Row below home, right hand',
          steps: keys('N', 'M', 'COMMA', 'DOT', 'FSLH'),
        },
      ],
    },
    {
      heading: 'If you miss a letter',
      text: [
        [
          { key: 'BSPC' },
          ' is under your right thumb now: the near large key. The next lesson is about the thumbs.',
        ],
      ],
      statements: [{ key: 'BSPC', hand: 'right', finger: 'thumb', place: 'near large key' }],
      exercises: [
        { id: 'word-boxcar', kind: 'text', ask: 'Type the word', expected: 'boxcar' },
        { id: 'word-maximum', kind: 'text', ask: 'Type the word', expected: 'maximum' },
      ],
    },
  ],
};
