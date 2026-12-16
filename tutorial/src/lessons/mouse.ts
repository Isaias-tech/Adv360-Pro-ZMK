import { holding, keys } from './steps.ts';
import type { Lesson } from './types.ts';

const FIGMA_SELECT = 'https://help.figma.com/hc/en-us/articles/360040449873-Select-layers-and-objects';
const FIGMA_ZOOM =
  'https://help.figma.com/hc/en-us/articles/360041065034-Adjust-your-zoom-and-view-options';
const FIGMA_COPY = 'https://help.figma.com/hc/en-us/articles/4409078832791-Copy-and-paste-objects';

/** The right hand is on the mouse, so every key held here is one of the left hand. */
export const mouse: Lesson = {
  id: 'mouse',
  track: 'main',
  title: 'Left hand with the mouse',
  needs: 'editing',
  outcome: 'Your left hand holds the keys while your right hand stays on the mouse.',
  parts: [
    {
      heading: 'One hand on each',
      text: [
        [
          'Put your right hand on the mouse. Everything you hold while you draw is under your left hand: ',
          { key: 'SPACE' },
          ', ',
          { key: 'LCTRL' },
          ' and ',
          { key: 'LALT' },
          ' under the thumb, ',
          { key: 'LSHFT' },
          ' under the little finger.',
        ],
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
        },
        {
          id: 'mouse-zoom',
          kind: 'mouse',
          ask: 'Hold Ctrl, turn the wheel',
          note: 'It zooms in and out around the pointer.',
          held: ['LCTRL'],
          action: 'wheel',
          sources: [FIGMA_ZOOM],
        },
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
          { key: 'LCTRL' },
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
        {
          id: 'mouse-inside',
          kind: 'mouse',
          ask: 'Hold Ctrl, click the button in the card',
          held: ['LCTRL'],
          action: 'click',
          sources: [FIGMA_SELECT],
        },
      ],
    },
    {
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
    },
    {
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
    },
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
        {
          id: 'mouse-again-inside',
          kind: 'mouse',
          ask: 'Select the picture inside the card',
          held: ['LCTRL'],
          action: 'click',
        },
        {
          id: 'mouse-again-zoom',
          kind: 'mouse',
          ask: 'Zoom with the wheel',
          held: ['LCTRL'],
          action: 'wheel',
        },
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
};
