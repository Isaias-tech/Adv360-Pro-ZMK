import { forComputer } from '../computer/computer.ts';
import type { Computer } from '../computer/computer.ts';
import { MAC_SHORTCUTS } from './mac-sources.ts';
import { holding, keys } from './steps.ts';
import type { Lesson, LessonPart, MouseExercise } from './types.ts';
import { words } from './words.ts';

const FIGMA_SELECT = 'https://help.figma.com/hc/en-us/articles/360040449873-Select-layers-and-objects';
const FIGMA_ZOOM =
  'https://help.figma.com/hc/en-us/articles/360041065034-Adjust-your-zoom-and-view-options';
const FIGMA_COPY = 'https://help.figma.com/hc/en-us/articles/4409078832791-Copy-and-paste-objects';

/** Read on 2026-12-16. */
const FIGMA_PAN = 'https://help.figma.com/hc/en-us/articles/15297425105303-Explore-design-files';
const FIGMA_DELETE =
  'https://help.figma.com/hc/en-us/articles/360040450233-Arrange-layers-with-Smart-selection';

const ZOOM: Record<Computer, MouseExercise> = {
  windows: {
    id: 'mouse-zoom',
    kind: 'mouse',
    ask: 'Hold Ctrl, turn the wheel',
    note: 'It zooms in and out around the pointer.',
    held: ['LCTRL'],
    action: 'wheel',
    sources: [FIGMA_ZOOM],
  },
  mac: {
    id: 'mac-mouse-zoom',
    kind: 'mouse',
    ask: 'Hold Cmd, turn the wheel',
    note: 'It zooms in and out around the pointer. Hold Cmd with your left hand.',
    held: ['LGUI'],
    action: 'wheel',
    sources: [FIGMA_ZOOM],
  },
};

const INSIDE: Record<Computer, MouseExercise> = {
  windows: {
    id: 'mouse-inside',
    kind: 'mouse',
    ask: 'Hold Ctrl, click the button in the card',
    held: ['LCTRL'],
    action: 'click',
    sources: [FIGMA_SELECT],
  },
  mac: {
    id: 'mac-mouse-inside',
    kind: 'mouse',
    ask: 'Hold Cmd, click the button in the card',
    note: 'Hold Cmd with your left hand.',
    held: ['LGUI'],
    action: 'click',
    sources: [FIGMA_SELECT],
  },
};

const INSIDE_AGAIN: Record<Computer, MouseExercise> = {
  windows: {
    id: 'mouse-again-inside',
    kind: 'mouse',
    ask: 'Select the picture inside the card',
    held: ['LCTRL'],
    action: 'click',
  },
  mac: {
    id: 'mac-mouse-again-inside',
    kind: 'mouse',
    ask: 'Select the picture inside the card',
    held: ['LGUI'],
    action: 'click',
    sources: [FIGMA_SELECT],
  },
};

const ZOOM_AGAIN: Record<Computer, MouseExercise> = {
  windows: {
    id: 'mouse-again-zoom',
    kind: 'mouse',
    ask: 'Zoom with the wheel',
    held: ['LCTRL'],
    action: 'wheel',
  },
  mac: {
    id: 'mac-mouse-again-zoom',
    kind: 'mouse',
    ask: 'Zoom with the wheel',
    held: ['LGUI'],
    action: 'wheel',
    sources: [FIGMA_ZOOM],
  },
};

const WINDOWS_COPY_PART: LessonPart = {
  heading: 'Copy, and keep straight',
  text: [
    [
      'With ',
      { key: 'LALT' },
      ' held, a drag leaves the shape where it is and takes a copy along. With ',
      { key: 'LSHFT' },
      ' held, a drag stays on a straight line. Hold both for a copy in line with the first.',
    ],
    [
      { key: 'LCTRL' },
      ' and ',
      { key: 'LALT' },
      ' share your left thumb, so no exercise here asks for both with the mouse.',
    ],
  ],
  exercises: [
    {
      id: 'mouse-copy',
      kind: 'mouse',
      ask: 'Hold Alt, drag the circle',
      held: ['LALT'],
      action: 'drag',
      sources: [FIGMA_COPY],
    },
    {
      id: 'mouse-straight',
      kind: 'mouse',
      ask: 'Hold Shift, drag the square',
      held: ['LSHFT'],
      action: 'drag',
    },
    {
      id: 'mouse-straight-copy',
      kind: 'mouse',
      ask: 'Hold Alt and Shift, drag the circle',
      note: 'Thumb on Alt, little finger on Shift.',
      held: ['LALT', 'LSHFT'],
      action: 'drag',
    },
  ],
};

/** Without the straight drag: no page of Figma says which key keeps a drag straight. */
const MAC_COPY_PART: LessonPart = {
  heading: 'Copy',
  text: [
    words`With ${'LALT'} held, a drag leaves the shape where it is and takes a copy along.`,
  ],
  exercises: [
    {
      id: 'mouse-copy',
      kind: 'mouse',
      ask: 'Hold Option, drag the circle',
      held: ['LALT'],
      action: 'drag',
      sources: [FIGMA_COPY],
    },
  ],
};

const WINDOWS_REACH_PART: LessonPart = {
  heading: 'What the left hand cannot reach',
  text: [
    [
      { key: 'DEL' },
      ' is under your left thumb, so you can delete a shape without leaving the mouse. ',
      { key: 'BSPC' },
      ' and ',
      { key: 'ENTER' },
      ' are under your right thumb: for those the right hand comes back.',
    ],
    [
      'So it does for ',
      { key: 'LBKT' },
      ' and ',
      { key: 'RBKT' },
      ', which change the size of the brush in Photoshop. They are on the lowest row of the right hand.',
    ],
  ],
  statements: [
    { key: 'DEL', hand: 'left', finger: 'thumb', place: 'far large key' },
    { key: 'BSPC', hand: 'right', finger: 'thumb' },
    { key: 'ENTER', hand: 'right', finger: 'thumb' },
    { key: 'LBKT', hand: 'right', place: 'lowest row' },
    { key: 'RBKT', hand: 'right', place: 'lowest row' },
  ],
  exercises: [
    {
      id: 'mouse-delete',
      kind: 'keys',
      ask: 'Delete, then undo, twice',
      note: 'Keep your right hand on the mouse.',
      steps: [...keys('DEL'), ...holding(['LCTRL'], 'Z'), ...keys('DEL'), ...holding(['LCTRL'], 'Z')],
    },
    {
      id: 'mouse-brush',
      kind: 'keys',
      ask: 'Smaller brush, then larger',
      note: 'Let go of the mouse for these.',
      steps: keys('LBKT', 'LBKT', 'RBKT', 'RBKT'),
    },
  ],
};

const MAC_REACH_PART: LessonPart = {
  heading: 'What the left hand cannot reach',
  text: [
    words`${'DEL'} is under your left thumb, so you can delete a shape without leaving the mouse. ${'BSPC'} and ${'ENTER'} are under your right thumb: for those the right hand comes back.`,
    words`So it does for the shortcuts with ${'LGUI'}, such as undo: your right thumb holds and your left hand taps the letter.`,
  ],
  statements: [
    { key: 'DEL', hand: 'left', finger: 'thumb', place: 'far large key' },
    { key: 'BSPC', hand: 'right', finger: 'thumb' },
    { key: 'ENTER', hand: 'right', finger: 'thumb' },
    { key: 'LGUI', hand: 'right', finger: 'thumb' },
  ],
  exercises: [
    {
      id: 'mac-mouse-delete',
      kind: 'keys',
      ask: 'Delete, then undo, twice',
      note: 'Your right hand is on the mouse for Del, and comes back for Cmd+Z.',
      steps: [...keys('DEL'), ...holding(['LGUI'], 'Z'), ...keys('DEL'), ...holding(['LGUI'], 'Z')],
      canBeTaken: true,
      sources: [FIGMA_DELETE, MAC_SHORTCUTS],
    },
  ],
};

/**
 * The right hand is on the mouse, so every key held here is one of the left hand. Only Cmd is not: on
 * a Mac the left hand goes over to it.
 */
export const mouse = (computer: Computer): Lesson => ({
  id: 'mouse',
  track: 'main',
  title: 'Left hand with the mouse',
  needs: 'editing',
  finishedApart: computer === 'mac',
  outcome: 'Your left hand holds the keys while your right hand stays on the mouse.',
  parts: [
    {
      heading: 'One hand on each',
      text: [
        ...forComputer(computer, {
          windows: [
            words`Put your right hand on the mouse. Everything you hold while you draw is under your left hand: ${'SPACE'}, ${'LCTRL'} and ${'LALT'} under the thumb, ${'LSHFT'} under the little finger.`,
          ],
          mac: [
            words`Put your right hand on the mouse. Most of what you hold while you draw is under your left hand: ${'SPACE'} and ${'LALT'} under the thumb, ${'LSHFT'} under the little finger.`,
            words`${'LGUI'} is the exception: it is under your right thumb only, and that hand is on the mouse. So your left hand goes over to it, and comes back.`,
          ],
        }),
        [
          'Press the key first, then the mouse button. Let go of the button first, then the key. ' +
            'The canvas here answers the way Figma does.',
        ],
      ],
      statements: [
        { key: 'SPACE', hand: 'left', finger: 'thumb', place: 'near large key' },
        { key: 'LCTRL', hand: 'left', finger: 'thumb' },
        { key: 'LALT', hand: 'left', finger: 'thumb' },
        { key: 'LSHFT', hand: 'left', finger: 'pinky' },
      ],
      exercises: [
        {
          id: 'mouse-pan',
          kind: 'mouse',
          ask: 'Hold Space, drag the canvas',
          note: 'It moves the view. It does not matter where you start.',
          held: ['SPACE'],
          action: 'drag',
          ...forComputer(computer, { windows: {}, mac: { sources: [FIGMA_PAN] } }),
        },
        ZOOM[computer],
      ],
    },
    {
      heading: 'Select',
      text: [
        [
          'A click selects one shape and forgets the one before. With ',
          { key: 'LSHFT' },
          ' held, the click adds to what is selected.',
        ],
        [
          'A click on something inside a group selects the whole group. With ',
          { key: forComputer(computer, { windows: 'LCTRL', mac: 'LGUI' }) },
          ' held, the click goes straight to what is inside.',
        ],
      ],
      exercises: [
        {
          id: 'mouse-add',
          kind: 'mouse',
          ask: 'Hold Shift, click the square',
          note: 'The circle is selected already, and stays selected.',
          held: ['LSHFT'],
          action: 'click',
          sources: [FIGMA_SELECT],
        },
        INSIDE[computer],
      ],
    },
    forComputer(computer, { windows: WINDOWS_COPY_PART, mac: MAC_COPY_PART }),
    forComputer(computer, { windows: WINDOWS_REACH_PART, mac: MAC_REACH_PART }),
    {
      heading: 'All together',
      text: [['The same keys in another order. Your right hand stays on the mouse all the time.']],
      exercises: [
        {
          id: 'mouse-again-copy',
          kind: 'mouse',
          ask: 'Copy the square with a drag',
          held: ['LALT'],
          action: 'drag',
        },
        {
          id: 'mouse-again-pan',
          kind: 'mouse',
          ask: 'Move the view with a drag',
          held: ['SPACE'],
          action: 'drag',
        },
        INSIDE_AGAIN[computer],
        ZOOM_AGAIN[computer],
        {
          id: 'mouse-again-add',
          kind: 'mouse',
          ask: 'Add the card to the selection',
          held: ['LSHFT'],
          action: 'click',
        },
      ],
    },
  ],
});
