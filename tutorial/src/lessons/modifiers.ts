import { holding, keys } from './steps.ts';
import type { Lesson } from './types.ts';

const WINDOWS_SHORTCUTS =
  'https://support.microsoft.com/en-us/windows/keyboard-shortcuts-in-windows-dcc61a57-8ff0-cffe-9796-cb9706c75eec';
const JETBRAINS_SHORTCUTS = 'https://www.jetbrains.com/help/idea/reference-keymap-win-default.html';
const VSCODE_SHORTCUTS = 'https://code.visualstudio.com/docs/reference/default-keybindings';

export const modifiers: Lesson = {
  id: 'modifiers',
  track: 'main',
  title: 'Ctrl, Alt, Shift and Win',
  needs: 'thumbs',
  outcome: 'You know which hand holds and which hand taps.',
  parts: [
    {
      heading: 'Where they are',
      text: [
        [
          { key: 'LCTRL' },
          ', ',
          { key: 'LALT' },
          ' and ',
          { key: 'LGUI' },
          ' are under your thumbs, in the top row of the thumb keys. Left thumb: ',
          { key: 'LCTRL' },
          ' and ',
          { key: 'LALT' },
          '. Right thumb: ',
          { key: 'LGUI' },
          ' and ',
          { key: 'RCTRL' },
          '. ',
          { key: 'LSHFT' },
          ' stays under your little fingers.',
        ],
      ],
      statements: [
        { key: 'LCTRL', hand: 'left', finger: 'thumb', place: 'above Del' },
        { key: 'LALT', hand: 'left', finger: 'thumb', place: 'small column, top' },
        { key: 'LGUI', hand: 'right', finger: 'thumb', place: 'small column, top' },
        { key: 'RCTRL', hand: 'right', finger: 'thumb', place: 'above Enter' },
        { key: 'LSHFT', hand: 'left', finger: 'pinky' },
        { key: 'RSHFT', hand: 'right', finger: 'pinky' },
      ],
      exercises: [
        {
          id: 'find-mods',
          kind: 'keys',
          ask: 'Press each one and let go',
          steps: keys('LCTRL', 'LALT', 'RCTRL'),
        },
        {
          id: 'find-win',
          kind: 'keys',
          ask: 'Press Win',
          note: 'Start may open. Press Win again to close it.',
          steps: keys('LGUI'),
          canBeTaken: true,
          sources: [WINDOWS_SHORTCUTS],
        },
      ],
    },
    {
      heading: 'One hand holds, the other taps',
      text: [
        [
          'For a letter on the left, hold ',
          { key: 'RCTRL' },
          ' with your right thumb. For a letter on the right, hold it with your left thumb. No hand ' +
            'has to stretch. ',
          { key: 'LSHFT' },
          ' works the same way, with the little fingers.',
        ],
      ],
      exercises: [
        {
          id: 'shift-sides',
          kind: 'keys',
          ask: 'Hold the Shift of the other hand',
          steps: [
            { held: ['LSHFT'], key: 'J' },
            { held: ['RSHFT'], key: 'F' },
            { held: ['LSHFT'], key: 'P' },
            { held: ['RSHFT'], key: 'A' },
          ],
        },
        {
          id: 'ctrl-right',
          kind: 'keys',
          ask: 'Right Ctrl, letters on the left',
          steps: holding(['RCTRL'], 'A', 'C', 'X', 'V', 'Z', 'S'),
        },
        {
          id: 'ctrl-left',
          kind: 'keys',
          ask: 'Left Ctrl, letters on the right',
          steps: holding(['LCTRL'], 'P', 'K', 'Y', 'FSLH'),
        },
      ],
    },
    {
      heading: 'With a hand on the mouse',
      text: [
        [
          'When your right hand is on the mouse, your left hand works alone: thumb on ',
          { key: 'LCTRL' },
          ', fingers on the letters. That is when one hand both holds and taps.',
        ],
      ],
      exercises: [
        {
          id: 'ctrl-one-hand',
          kind: 'keys',
          ask: 'Left hand only',
          steps: holding(['LCTRL'], 'Z', 'C', 'V'),
        },
      ],
    },
    {
      heading: 'There is one Alt',
      text: [
        [
          { key: 'LALT' },
          ' is only under the left thumb; there is none on the right. For Ctrl+Alt, hold ',
          { key: 'LALT' },
          ' with the left thumb and ',
          { key: 'RCTRL' },
          ' with the right one.',
        ],
        [
          'This is the exception to one hand holding and the other tapping: the left ',
          { key: 'LCTRL' },
          ' and ',
          { key: 'LALT' },
          ' share a thumb, so both hands hold.',
        ],
      ],
      statements: [
        { key: 'LALT', hand: 'left', finger: 'thumb' },
        { key: 'RCTRL', hand: 'right', finger: 'thumb' },
        { missingKey: 'RALT' },
      ],
      exercises: [
        {
          id: 'alt',
          kind: 'keys',
          ask: 'Hold Alt',
          note: 'In JetBrains, Alt+Enter offers fixes. In VS Code, Alt with Up or Down moves the line.',
          steps: holding(['LALT'], 'ENTER', 'UP', 'DOWN'),
          canBeTaken: true,
          sources: [JETBRAINS_SHORTCUTS, VSCODE_SHORTCUTS],
        },
        {
          id: 'ctrl-alt',
          kind: 'keys',
          ask: 'One thumb on each',
          steps: holding(['LALT', 'RCTRL'], 'L', 'DOWN'),
          canBeTaken: true,
          sources: [JETBRAINS_SHORTCUTS, VSCODE_SHORTCUTS],
        },
      ],
    },
    {
      heading: 'Ctrl and Shift together',
      text: [
        [
          'One hand holds both: thumb on ',
          { key: 'LCTRL' },
          ', little finger on ',
          { key: 'LSHFT' },
          '. Always add the letter. Ctrl and Shift without one can switch your Windows keyboard layout.',
        ],
      ],
      exercises: [
        {
          id: 'ctrl-shift',
          kind: 'keys',
          ask: 'One hand holds both',
          steps: [
            { held: ['RCTRL', 'RSHFT'], key: 'Z' },
            { held: ['LCTRL', 'LSHFT'], key: 'K' },
          ],
        },
        {
          id: 'copy-line',
          kind: 'text',
          ask: 'Double the text without retyping it',
          start: 'thumb keys ',
          expected: 'thumb keys thumb keys ',
          hint: 'Ctrl+A, Ctrl+C, End, Ctrl+V.',
        },
        {
          id: 'alt-tab',
          kind: 'self-check',
          ask: 'Do this in Windows',
          place: 'Windows',
          effect: 'switch to another window',
          chord: { held: ['LALT'], key: 'TAB' },
          sources: [WINDOWS_SHORTCUTS],
        },
        {
          id: 'mods-memory',
          kind: 'keys',
          ask: 'Which hand holds?',
          cue: 'from-memory',
          steps: [
            { held: ['RCTRL'], key: 'C' },
            { held: ['LCTRL'], key: 'P' },
            { held: ['RSHFT'], key: 'F' },
            { held: ['LALT', 'RCTRL'], key: 'L' },
            { held: ['RCTRL'], key: 'Z' },
            { held: ['LCTRL'], key: 'K' },
            { held: ['LSHFT'], key: 'J' },
          ],
          canBeTaken: true,
          sources: [JETBRAINS_SHORTCUTS],
        },
      ],
    },
  ],
};
