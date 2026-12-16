import { forComputer } from '../computer/computer.ts';
import type { Computer } from '../computer/computer.ts';
import { MAC_FUNCTION_KEYS } from './mac-sources.ts';
import { keys } from './steps.ts';
import type { Lesson } from './types.ts';
import { words } from './words.ts';

const CHROME_SHORTCUTS =
  'https://support.google.com/chrome/answer/157179?hl=en&co=GENIE.Platform%3DDesktop';

const FUNCTION_KEY_SOURCES: Record<Computer, string[]> = {
  windows: [CHROME_SHORTCUTS],
  mac: [MAC_FUNCTION_KEYS],
};

const TEXT_EDITOR: Record<Computer, string> = { windows: 'Notepad', mac: 'TextEdit' };

export const layers = (computer: Computer): Lesson => ({
  id: 'layers',
  track: 'main',
  title: 'Layers: Fn, Keypad and Mod',
  needs: 'moved-keys',
  outcome: 'You can reach the function keys and the number pad, and you know which keys to leave alone.',
  parts: [
    {
      heading: 'Fn: hold it for the function keys',
      text: [
        words`A layer gives the same keys another meaning. The keyboard does that by itself: the page cannot see Fn, Kp or Mod, only the key they make.`,
        words`Fn is in both lower outer corners, under the little fingers. Hold it with the hand that does not press the key.`,
        words`The function keys are one place to the left of their numbers: F1 is on ${'EQUAL'}, F2 on ${'N1'}, and so on to F6 on ${'N5'}. On the right half, F7 is on ${'N6'} and F12 on ${'MINUS'}.`,
        ...forComputer(computer, {
          windows: [],
          mac: [
            words`This Fn is not the Fn of a Mac keyboard: it works only inside this keyboard. If F1 or F12 changes the brightness or the sound, open System Settings, Keyboard, Keyboard Shortcuts, Function Keys, and turn on "Use F1, F2, etc. keys as standard function keys".`,
          ],
        }),
      ],
      statements: [
        {
          layerKeys: 'fn',
          are: [
            { hand: 'left', place: 'lowest row' },
            { hand: 'right', place: 'lowest row' },
          ],
        },
        { layer: 'fn', at: 'EQUAL', does: '&kp F1' },
        { layer: 'fn', at: 'N1', does: '&kp F2' },
        { layer: 'fn', at: 'N5', does: '&kp F6' },
        { layer: 'fn', at: 'N6', does: '&kp F7' },
        { layer: 'fn', at: 'MINUS', does: '&kp F12' },
      ],
      exercises: [
        {
          id: 'fn-ends',
          kind: 'keys',
          ask: 'The first and the last: F1 and F12',
          steps: keys('F1', 'F12', 'F1', 'F12'),
          canBeTaken: true,
          sources: FUNCTION_KEY_SOURCES[computer],
        },
        {
          id: 'fn-left',
          kind: 'keys',
          ask: 'Left half: hold the right Fn',
          steps: keys('F1', 'F2', 'F3', 'F4', 'F6'),
          canBeTaken: true,
          sources: FUNCTION_KEY_SOURCES[computer],
        },
        {
          id: 'fn-right',
          kind: 'keys',
          ask: 'Right half: hold the left Fn',
          steps: keys('F7', 'F8', 'F9', 'F10', 'F12'),
          canBeTaken: true,
          sources: FUNCTION_KEY_SOURCES[computer],
        },
        {
          id: 'fn-memory',
          kind: 'keys',
          ask: 'The ones editors use most',
          cue: 'from-memory',
          steps: keys('F2', 'F12', 'F8', 'F2', 'F9', 'F12'),
          canBeTaken: true,
          sources: FUNCTION_KEY_SOURCES[computer],
        },
      ],
    },
    {
      heading: 'Keypad: press it once for on, once for off',
      text: [
        words`Kp is in the number row, the innermost key of the left half. Press it once and let go: your right hand is now on a number pad. Press it again to go back.`,
        words`4 5 6 are on ${'J'} ${'K'} ${'L'}, where your fingers rest. 7 8 9 are above them and 1 2 3 below. + is on ${'SEMI'}, and 0 is under your right thumb.`,
        words`That thumb key is ${'BSPC'} the rest of the time, so with Keypad on you have no Backspace. Letters that turn into numbers mean that Keypad is still on.`,
      ],
      statements: [
        { layerKeys: 'keypad', are: [{ hand: 'left', place: 'number row' }] },
        { layer: 'keypad', at: 'J', does: '&kp KP_N4' },
        { layer: 'keypad', at: 'K', does: '&kp KP_N5' },
        { layer: 'keypad', at: 'L', does: '&kp KP_N6' },
        { layer: 'keypad', at: 'U', does: '&kp KP_N7' },
        { layer: 'keypad', at: 'I', does: '&kp KP_N8' },
        { layer: 'keypad', at: 'O', does: '&kp KP_N9' },
        { layer: 'keypad', at: 'M', does: '&kp KP_N1' },
        { layer: 'keypad', at: 'COMMA', does: '&kp KP_N2' },
        { layer: 'keypad', at: 'DOT', does: '&kp KP_N3' },
        { layer: 'keypad', at: 'SEMI', does: '&kp KP_PLUS' },
        { layer: 'keypad', at: 'BSPC', does: '&kp KP_N0' },
      ],
      exercises: [
        {
          id: 'keypad-on',
          kind: 'keys',
          ask: 'Press Kp once, then 4 5 6',
          steps: keys('KP_N4', 'KP_N5', 'KP_N6'),
        },
        {
          id: 'keypad-numbers',
          kind: 'keys',
          ask: 'A screen size: 1920, then 1080',
          note: 'Keypad is still on. Do not press Kp again yet.',
          steps: keys('KP_N1', 'KP_N9', 'KP_N2', 'KP_N0', 'KP_N1', 'KP_N0', 'KP_N8', 'KP_N0'),
        },
        {
          id: 'keypad-sum',
          kind: 'keys',
          ask: 'A sum: 7 + 3 + 6',
          steps: keys('KP_N7', 'KP_PLUS', 'KP_N3', 'KP_PLUS', 'KP_N6'),
        },
        {
          id: 'keypad-off',
          kind: 'keys',
          ask: 'Press Kp to turn it off, then J K L and Backspace',
          note: 'If numbers come out, press Kp once more.',
          steps: keys('J', 'K', 'L', 'BSPC'),
        },
      ],
    },
    {
      heading: 'Mod: read this before you hold it',
      text: [
        words`Mod is in the number row, the innermost key of the right half. You hold it, like Fn. It changes settings of the keyboard itself, and some of its keys cut the connection:`,
        words`Mod with ${'LGUI'}, under your right thumb, clears the current Bluetooth pairing. You would have to pair the keyboard again.`,
        words`Mod with ${'N1'} to ${'N5'} changes to another Bluetooth profile, so the computer stops hearing the keyboard. The profile you use now is one of those five: press its number to come back.`,
        words`Mod with the innermost key beside ${'T'}, or the one beside ${'Y'}, starts the bootloader. The keyboard then waits for new firmware and does not type.`,
        words`Mod with ${'ESC'} unlocks Studio, which lets a program change the keys.`,
        words`No exercise asks for any of these. The safe ones: Mod with ${'ENTER'} turns the key lights on and off, with ${'UP'} and ${'DOWN'} it makes them brighter and darker, and with ${'V'} it types the version of the firmware.`,
      ],
      statements: [
        { layerKeys: 'mod', are: [{ hand: 'right', place: 'number row' }] },
        { layer: 'mod', at: 'LGUI', does: '&bt BT_CLR' },
        { layer: 'mod', at: 'N1', does: '&bt BT_SEL 0' },
        { layer: 'mod', at: 'N5', does: '&bt BT_SEL 4' },
        { layer: 'mod', at: 'ESC', does: '&studio_unlock' },
        { layer: 'mod', at: 'ENTER', does: '&bl BL_TOG' },
        { layer: 'mod', at: 'UP', does: '&bl BL_INC' },
        { layer: 'mod', at: 'DOWN', does: '&bl BL_DEC' },
        { layer: 'mod', at: 'V', does: '&macro_ver' },
      ],
      exercises: [
        {
          id: 'mod-version',
          kind: 'self-check',
          ask: `Do this in ${TEXT_EDITOR[computer]}`,
          note: 'Hold Mod with your right hand and press V once with your left.',
          place: TEXT_EDITOR[computer],
          effect: 'type a version number and Enter',
          binding: '&macro_ver',
          steps: [
            {
              text: forComputer(computer, {
                windows: 'Open Notepad and leave the cursor in its empty page.',
                mac: 'Open TextEdit, make a new document, and leave the cursor in its empty page.',
              }),
            },
            { text: 'Hold Mod, press V, let go of both.' },
            { text: 'A date and some letters appear: the version of the firmware.' },
          ],
        },
      ],
    },
  ],
});
