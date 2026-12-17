import { forComputer } from '../computer/computer.ts';
import type { Computer } from '../computer/computer.ts';
import type { Chord, KeyName, Modifier } from '../keyboard/index.ts';
import {
  MAC_CHROME_SHORTCUTS,
  MAC_CLIPBOARD_HISTORY,
  MAC_JETBRAINS_SHORTCUTS,
  MAC_SHORTCUTS,
} from './mac-sources.ts';
import type { KeysExercise, Lesson, LessonPart, SelfCheckExercise } from './types.ts';
import { words } from './words.ts';

/** Read on 2026-12-16. Each exercise names the pages that document its keys. */
const WINDOWS =
  'https://support.microsoft.com/en-us/windows/keyboard-shortcuts-in-windows-dcc61a57-8ff0-cffe-9796-cb9706c75eec';
const CHROME =
  'https://support.google.com/chrome/answer/157179?hl=en&co=GENIE.Platform%3DDesktop';
const VSCODE = 'https://code.visualstudio.com/docs/reference/default-keybindings';
/** The default Windows keymap, on the pages of IntelliJ IDEA: WebStorm's own list is not online. */
const JETBRAINS = 'https://www.jetbrains.com/help/idea/reference-keymap-win-default.html';
const AFFINITY = 'https://affinity.help/designer2/en-US.lproj/pages/Workspace/shortcuts.html';
const PHOTOSHOP =
  'https://helpx.adobe.com/content/dam/help/en/photoshop/using/default-keyboard-shortcuts/photoshop-keyboard-shortcuts.pdf';
/** Adobe's older list, for what the newer one leaves out. */
const PHOTOSHOP_CC = 'https://helpx.adobe.com/content/dam/help/attachments/PhotoshopCC-KBSC.pdf';

function figma(article: string): string {
  return `https://help.figma.com/hc/en-us/articles/${article}`;
}

function chord(held: Modifier[], key: KeyName): Chord {
  return { held, key };
}

/** A shortcut the page can see, unless the browser or Windows is faster. */
function shortcut(
  id: string,
  ask: string,
  steps: Chord[],
  sources: string[],
  note?: string,
): KeysExercise {
  return { id, kind: 'keys', ask, steps, sources, canBeTaken: true, ...(note ? { note } : {}) };
}

/** A shortcut that would close or leave the page: it is tried elsewhere and confirmed. */
function elsewhere(
  id: string,
  ask: string,
  step: Chord,
  { place, effect, source, note }: { place: string; effect: string; source: string; note?: string },
): SelfCheckExercise {
  return {
    id,
    kind: 'self-check',
    ask,
    place,
    effect,
    chord: step,
    sources: [source],
    ...(note ? { note } : {}),
  };
}

const WINDOWS_PARTS: LessonPart[] = [
  {
    heading: 'The same everywhere',
    text: [
      words`These work in editors, in design programs and in the browser. Hold Ctrl with the hand that does not press the letter.`,
      words`Redo is the one to watch. VS Code and Windows use Ctrl+Y. Photoshop, Affinity and JetBrains use Ctrl+Shift+Z, and in JetBrains Ctrl+Y deletes the line.`,
    ],
    exercises: [
      shortcut(
        'shared-clipboard',
        'Select all, copy, cut, paste',
        [chord(['RCTRL'], 'A'), chord(['RCTRL'], 'C'), chord(['RCTRL'], 'X'), chord(['RCTRL'], 'V')],
        [WINDOWS],
      ),
      shortcut('shared-undo', 'Undo', [chord(['RCTRL'], 'Z')], [WINDOWS, VSCODE, JETBRAINS, AFFINITY]),
      shortcut(
        'shared-redo-y',
        'Redo in VS Code and Windows',
        [chord(['LCTRL'], 'Y')],
        [WINDOWS, VSCODE],
      ),
      shortcut(
        'shared-redo-shift-z',
        'Redo in Photoshop, Affinity and JetBrains',
        [chord(['RCTRL', 'RSHFT'], 'Z')],
        [JETBRAINS, AFFINITY, PHOTOSHOP_CC],
      ),
      shortcut(
        'shared-save',
        'Save, then save as',
        [chord(['RCTRL'], 'S'), chord(['RCTRL', 'RSHFT'], 'S')],
        [VSCODE, AFFINITY],
      ),
      shortcut('shared-find', 'Find', [chord(['RCTRL'], 'F')], [WINDOWS, VSCODE, JETBRAINS, CHROME]),
      shortcut(
        'shared-zoom',
        'Zoom in, out, and back',
        [chord(['RCTRL'], 'EQUAL'), chord(['LCTRL'], 'MINUS'), chord(['LCTRL'], 'N0')],
        [CHROME, AFFINITY],
        'The equals key stands for plus. In Affinity the last one fits the page in the window.',
      ),
    ],
  },
  {
    heading: 'Photoshop and Affinity',
    text: [
      words`The two share most of their layer shortcuts. The brackets move a layer up and down, and here they are under your right hand.`,
      words`In a design program your right hand is mostly on the mouse. So hold the left ${'LCTRL'} and tap with the fingers of the same hand. The right one counts too.`,
    ],
    statements: [
      { key: 'LBKT', hand: 'right' },
      { key: 'RBKT', hand: 'right' },
    ],
    exercises: [
      shortcut(
        'layers-duplicate',
        'Duplicate the layer',
        [chord(['CTRL'], 'J')],
        [AFFINITY, PHOTOSHOP],
      ),
      shortcut('layers-group', 'Group the layers', [chord(['CTRL'], 'G')], [AFFINITY, PHOTOSHOP_CC]),
      shortcut('layers-deselect', 'Deselect', [chord(['CTRL'], 'D')], [AFFINITY, PHOTOSHOP]),
      shortcut(
        'layers-order',
        'One layer up, one layer down',
        [chord(['CTRL'], 'RBKT'), chord(['CTRL'], 'LBKT')],
        [AFFINITY, PHOTOSHOP_CC],
      ),
      shortcut(
        'affinity-export',
        'Export, in Affinity',
        [chord(['RCTRL', 'LALT', 'RSHFT'], 'S')],
        [AFFINITY],
        'Right hand: Ctrl and Shift. Left hand: Alt and S.',
      ),
    ],
  },
  {
    heading: 'VS Code',
    text: [
      words`The first two open everything else: a file by its name, a command by its name. Learn those and you can look up the rest.`,
      words`For ${'F2'} and ${'F12'}, hold Fn with the other hand.`,
    ],
    exercises: [
      shortcut('vscode-file', 'Go to a file', [chord(['LCTRL'], 'P')], [VSCODE]),
      shortcut(
        'vscode-command',
        'Show all commands',
        [chord(['LCTRL', 'LSHFT'], 'P')],
        [VSCODE],
      ),
      shortcut(
        'vscode-next-match',
        'Select the next match too',
        [chord(['RCTRL'], 'D'), chord(['RCTRL'], 'D')],
        [VSCODE],
        'Each press adds one more place to edit.',
      ),
      shortcut('vscode-comment', 'Comment the line', [chord(['LCTRL'], 'FSLH')], [VSCODE]),
      shortcut(
        'vscode-copy-line',
        'Copy the line down',
        [chord(['LALT', 'LSHFT'], 'DOWN')],
        [VSCODE],
      ),
      shortcut('vscode-delete-line', 'Delete the line', [chord(['LCTRL', 'LSHFT'], 'K')], [VSCODE]),
      shortcut(
        'vscode-cursors',
        'Add a cursor below, then above',
        [chord(['RCTRL', 'LALT'], 'DOWN'), chord(['RCTRL', 'LALT'], 'UP')],
        [VSCODE],
      ),
      shortcut(
        'vscode-format',
        'Format the file',
        [chord(['LALT', 'RSHFT'], 'F')],
        [VSCODE],
      ),
      shortcut(
        'vscode-symbol',
        'Go to the definition, then rename',
        [chord([], 'F12'), chord([], 'F2')],
        [VSCODE],
      ),
      shortcut('vscode-terminal', 'Open the terminal', [chord(['RCTRL'], 'GRAVE')], [VSCODE]),
      shortcut(
        'vscode-shortcuts',
        'Open the list of shortcuts',
        [chord(['LCTRL'], 'K'), chord(['RCTRL'], 'S')],
        [VSCODE],
        'Two chords, one after the other.',
      ),
    ],
  },
  {
    heading: 'WebStorm and other JetBrains editors',
    text: [
      words`JetBrains puts its refactorings on Ctrl+Alt. That is one thumb on each side: ${'LALT'} left, ${'RCTRL'} right, and the fingers stay free for the letter.`,
      words`${'LSHFT'} tapped twice searches everywhere. Tap it; do not hold it.`,
    ],
    statements: [
      { key: 'LALT', hand: 'left', finger: 'thumb' },
      { key: 'RCTRL', hand: 'right', finger: 'thumb' },
    ],
    exercises: [
      shortcut(
        'jetbrains-search',
        'Search everywhere: Shift twice',
        [chord([], 'LSHFT'), chord([], 'LSHFT')],
        [JETBRAINS],
      ),
      shortcut('jetbrains-action', 'Find an action', [chord(['RCTRL', 'RSHFT'], 'A')], [JETBRAINS]),
      shortcut('jetbrains-recent', 'Recent files', [chord(['RCTRL'], 'E')], [JETBRAINS]),
      shortcut('jetbrains-declaration', 'Go to the declaration', [chord(['RCTRL'], 'B')], [JETBRAINS]),
      shortcut(
        'jetbrains-back',
        'Go back to where you were',
        [chord(['RCTRL', 'LALT'], 'LEFT')],
        [JETBRAINS],
      ),
      shortcut('jetbrains-reformat', 'Reformat the code', [chord(['RCTRL', 'LALT'], 'L')], [JETBRAINS]),
      shortcut(
        'jetbrains-duplicate',
        'Duplicate the line, then delete it',
        [chord(['RCTRL'], 'D'), chord(['LCTRL'], 'Y')],
        [JETBRAINS],
      ),
      shortcut(
        'jetbrains-move',
        'Move the statement up, then down',
        [chord(['LCTRL', 'LSHFT'], 'UP'), chord(['LCTRL', 'LSHFT'], 'DOWN')],
        [JETBRAINS],
      ),
      shortcut(
        'jetbrains-rename',
        'Rename: Shift and F6',
        [chord(['LSHFT'], 'F6')],
        [JETBRAINS],
        'The right hand holds Fn. The left hand holds Shift and presses F6.',
      ),
      shortcut(
        'jetbrains-extract',
        'Make a variable, then a method',
        [chord(['RCTRL', 'LALT'], 'V'), chord(['RCTRL', 'LALT'], 'M')],
        [JETBRAINS],
      ),
      shortcut(
        'jetbrains-surround',
        'Surround with an if or a try',
        [chord(['RCTRL', 'LALT'], 'T')],
        [JETBRAINS],
      ),
      elsewhere('jetbrains-extend', 'Extend the selection', chord(['RCTRL'], 'W'), {
        place: 'WebStorm',
        effect: 'close this tab',
        source: JETBRAINS,
        note: 'Each press selects a little more: the word, the expression, the line.',
      }),
      elsewhere('jetbrains-file', 'Go to a file', chord(['LCTRL', 'LSHFT'], 'N'), {
        place: 'WebStorm',
        effect: 'open an incognito window',
        source: JETBRAINS,
      }),
    ],
  },
  {
    heading: 'Figma',
    text: [
      words`Figma builds with Ctrl+Alt: a frame, a component, the properties of a layer. Your right hand is often on the mouse here, so for Ctrl or Shift alone use the left hand for both: the hold and the letter. The right ones count too.`,
      words`For Ctrl+Alt the right hand comes back for a moment: its thumb holds ${'RCTRL'}, the left one ${'LALT'}.`,
    ],
    exercises: [
      shortcut(
        'figma-actions',
        'Open the actions menu',
        [chord(['CTRL'], 'K')],
        [figma('23570416033943-Use-the-actions-menu-in-Figma-Design')],
      ),
      shortcut(
        'figma-duplicate',
        'Duplicate',
        [chord(['CTRL'], 'D')],
        [figma('360041539473-Frames-in-Figma-Design')],
      ),
      shortcut(
        'figma-group',
        'Group, then ungroup',
        [chord(['CTRL'], 'G'), chord(['CTRL', 'SHIFT'], 'G')],
        [figma('360039832054-The-difference-between-frames-and-groups')],
      ),
      shortcut(
        'figma-frame',
        'Put a frame around the selection',
        [chord(['RCTRL', 'LALT'], 'G')],
        [figma('360041539473-Frames-in-Figma-Design')],
      ),
      shortcut(
        'figma-auto-layout',
        'Add auto layout',
        [chord(['SHIFT'], 'A')],
        [figma('360040451373-Guide-to-auto-layout')],
      ),
      shortcut(
        'figma-component',
        'Make a component',
        [chord(['RCTRL', 'LALT'], 'K')],
        [figma('360038663154-Create-components-to-reuse-in-designs')],
      ),
      shortcut(
        'figma-detach',
        'Detach the instance',
        [chord(['RCTRL', 'LALT'], 'B')],
        [figma('360038665754-Detach-an-instance-from-the-component')],
      ),
      shortcut(
        'figma-properties',
        'Copy the properties, then paste them',
        [chord(['RCTRL', 'LALT'], 'C'), chord(['RCTRL', 'LALT'], 'V')],
        [figma('4412765442967-Copy-and-paste-properties-between-layers')],
      ),
    ],
  },
  {
    heading: 'Windows',
    text: [
      words`${'LGUI'} is under your right thumb, so the letters of the left hand are easy. The page cannot see these: do each one in Windows and come back.`,
      words`Ctrl+Alt+Del is awkward here, as ${'LALT'} and ${'DEL'} are both under the left thumb. For the Task Manager, Ctrl+Shift+Esc is easier.`,
    ],
    statements: [
      { key: 'LGUI', hand: 'right', finger: 'thumb' },
      { key: 'LALT', hand: 'left', finger: 'thumb' },
      { key: 'DEL', hand: 'left', finger: 'thumb' },
    ],
    exercises: [
      elsewhere('windows-desktop', 'Show the desktop, and come back', chord(['LGUI'], 'D'), {
        place: 'Windows',
        effect: 'hide every window',
        source: WINDOWS,
      }),
      elsewhere('windows-explorer', 'Open File Explorer', chord(['LGUI'], 'E'), {
        place: 'Windows',
        effect: 'open File Explorer',
        source: WINDOWS,
      }),
      elsewhere('windows-clipboard', 'Open the clipboard history', chord(['LGUI'], 'V'), {
        place: 'Windows',
        effect: 'open the clipboard history',
        source: WINDOWS,
      }),
      elsewhere('windows-capture', 'Capture a part of the screen', chord(['LGUI', 'RSHFT'], 'S'), {
        place: 'Windows',
        effect: 'start a screen capture',
        source: WINDOWS,
        note: 'Press Esc to cancel the capture.',
      }),
      elsewhere('windows-snap', 'Put the window on the left half', chord(['LGUI'], 'LEFT'), {
        place: 'Windows',
        effect: 'move this window',
        source: WINDOWS,
      }),
      elsewhere('windows-tasks', 'Open the Task Manager', chord(['RCTRL', 'RSHFT'], 'ESC'), {
        place: 'Windows',
        effect: 'open the Task Manager',
        source: WINDOWS,
      }),
      {
        ...elsewhere('windows-close', 'Close a window', chord(['LALT'], 'F4'), {
          place: 'a window you do not need',
          effect: 'close this window',
          source: WINDOWS,
          note: 'Open File Explorer and close that one. Hold Fn with your right hand.',
        }),
        alwaysTaken: true,
      },
      {
        ...elsewhere('windows-lock', 'Lock the computer', chord(['LGUI'], 'L'), {
          place: 'Windows',
          effect: 'lock the computer',
          source: WINDOWS,
          note: 'You will need your password or PIN to come back.',
        }),
        alwaysTaken: true,
      },
    ],
  },
  {
    heading: 'Browser',
    text: [
      words`Tabs first. ${'T'} and ${'W'} are under the left hand, so the right thumb holds Ctrl. Try the ones that open or close something in another Chrome window, so that this page stays.`,
    ],
    statements: [
      { key: 'T', hand: 'left' },
      { key: 'W', hand: 'left' },
    ],
    exercises: [
      elsewhere('browser-new-tab', 'Open a new tab', chord(['RCTRL'], 'T'), {
        place: 'another Chrome window',
        effect: 'open a tab over this one',
        source: CHROME,
      }),
      elsewhere('browser-next-tab', 'Go to the next tab', chord(['RCTRL'], 'TAB'), {
        place: 'another Chrome window',
        effect: 'go to another tab',
        source: CHROME,
      }),
      elsewhere('browser-close-tab', 'Close the tab', chord(['RCTRL'], 'W'), {
        place: 'another Chrome window',
        effect: 'close this page',
        source: CHROME,
      }),
      elsewhere('browser-reopen-tab', 'Open the closed tab again', chord(['RCTRL', 'RSHFT'], 'T'), {
        place: 'another Chrome window',
        effect: 'open the tab you closed last',
        source: CHROME,
      }),
      shortcut('browser-address', 'Go to the address bar', [chord(['LCTRL'], 'L')], [CHROME]),
      elsewhere('browser-reload', 'Reload without the cache', chord(['RCTRL', 'RSHFT'], 'R'), {
        place: 'another Chrome window',
        effect: 'reload this page',
        source: CHROME,
      }),
      elsewhere('browser-back', 'Go back one page', chord(['LALT'], 'LEFT'), {
        place: 'another Chrome window',
        effect: 'leave this page',
        source: CHROME,
      }),
      shortcut('browser-tools', 'Open the developer tools', [chord([], 'F12')], [CHROME], 'Hold Fn with your left hand.'),
    ],
  },
  {
    heading: 'From memory',
    text: [
      words`One from each place. Think of which hand holds before you press.`,
    ],
    exercises: [
      {
        ...shortcut(
          'shortcuts-memory',
          'Undo, find, duplicate, command, reformat, component',
          [
            chord(['RCTRL'], 'Z'),
            chord(['RCTRL'], 'F'),
            chord(['LCTRL'], 'J'),
            chord(['LCTRL', 'LSHFT'], 'P'),
            chord(['RCTRL', 'LALT'], 'L'),
            chord(['RCTRL', 'LALT'], 'K'),
          ],
          [
            WINDOWS,
            AFFINITY,
            VSCODE,
            JETBRAINS,
            figma('360038663154-Create-components-to-reuse-in-designs'),
          ],
        ),
        cue: 'from-memory',
      },
    ],
  },
];

/**
 * A shortcut that would close or leave the page if macOS or Chrome takes it even in full screen. So the
 * page only shows it, and never asks to press it here.
 */
function takenByMac(
  id: string,
  ask: string,
  step: Chord,
  { source = MAC_SHORTCUTS, ...words }: { place: string; effect: string; source?: string; note?: string },
): SelfCheckExercise {
  return { ...elsewhere(id, ask, step, { ...words, source }), alwaysTaken: true };
}

const MAC_PARTS: LessonPart[] = [
  {
    heading: 'The same everywhere',
    text: [
      words`These work in almost every program. Your right thumb holds ${'LGUI'}. The left hand taps its letters; for a letter on the right, the right hand does both.`,
      words`Redo is undo with Shift: Cmd+Shift+Z.`,
    ],
    statements: [{ key: 'LGUI', hand: 'right', finger: 'thumb' }],
    exercises: [
      shortcut(
        'mac-shared-clipboard',
        'Select all, copy, cut, paste',
        [chord(['LGUI'], 'A'), chord(['LGUI'], 'C'), chord(['LGUI'], 'X'), chord(['LGUI'], 'V')],
        [MAC_SHORTCUTS],
      ),
      shortcut(
        'mac-shared-undo-redo',
        'Undo, then redo',
        [chord(['LGUI'], 'Z'), chord(['LGUI', 'RSHFT'], 'Z')],
        [MAC_SHORTCUTS, MAC_JETBRAINS_SHORTCUTS],
      ),
      shortcut(
        'mac-shared-save',
        'Save, then save as',
        [chord(['LGUI'], 'S'), chord(['LGUI', 'RSHFT'], 'S')],
        [MAC_SHORTCUTS],
        'In some programs the second one makes a copy of the document.',
      ),
      shortcut(
        'mac-shared-find',
        'Find',
        [chord(['LGUI'], 'F')],
        [MAC_SHORTCUTS, MAC_CHROME_SHORTCUTS, MAC_JETBRAINS_SHORTCUTS],
      ),
      shortcut(
        'mac-shared-zoom',
        'Zoom in, out, and back',
        [chord(['LGUI'], 'EQUAL'), chord(['LGUI'], 'MINUS'), chord(['LGUI'], 'N0')],
        [MAC_CHROME_SHORTCUTS],
        'The equals key stands for plus.',
      ),
    ],
  },
  {
    heading: 'JetBrains editors',
    text: [
      words`JetBrains puts its refactorings on Cmd+Option. That is one thumb on each side: ${'LALT'} left, ${'LGUI'} right, and the fingers stay free for the letter.`,
      words`${'LSHFT'} tapped twice searches everywhere. Tap it; do not hold it.`,
    ],
    statements: [
      { key: 'LALT', hand: 'left', finger: 'thumb' },
      { key: 'LGUI', hand: 'right', finger: 'thumb' },
    ],
    exercises: [
      shortcut(
        'jetbrains-search',
        'Search everywhere: Shift twice',
        [chord([], 'LSHFT'), chord([], 'LSHFT')],
        [MAC_JETBRAINS_SHORTCUTS],
      ),
      shortcut(
        'mac-jetbrains-action',
        'Find an action',
        [chord(['LGUI', 'RSHFT'], 'A')],
        [MAC_JETBRAINS_SHORTCUTS],
      ),
      shortcut(
        'mac-jetbrains-file',
        'Go to a file',
        [chord(['LGUI', 'LSHFT'], 'O')],
        [MAC_JETBRAINS_SHORTCUTS],
      ),
      shortcut('mac-jetbrains-recent', 'Recent files', [chord(['LGUI'], 'E')], [MAC_JETBRAINS_SHORTCUTS]),
      shortcut(
        'mac-jetbrains-declaration',
        'Go to the declaration',
        [chord(['LGUI'], 'B')],
        [MAC_JETBRAINS_SHORTCUTS],
      ),
      shortcut(
        'mac-jetbrains-back',
        'Go back to where you were',
        [chord(['LGUI'], 'LBKT')],
        [MAC_JETBRAINS_SHORTCUTS],
      ),
      shortcut(
        'mac-jetbrains-reformat',
        'Reformat the code',
        [chord(['LGUI', 'LALT'], 'L')],
        [MAC_JETBRAINS_SHORTCUTS],
      ),
      shortcut(
        'mac-jetbrains-duplicate',
        'Duplicate the line, then delete it',
        [chord(['LGUI'], 'D'), chord(['LGUI'], 'BSPC')],
        [MAC_JETBRAINS_SHORTCUTS],
        'Cmd and Backspace are both under your right thumb: let your left hand help.',
      ),
      shortcut(
        'mac-jetbrains-move',
        'Move the statement up, then down',
        [chord(['LGUI', 'LSHFT'], 'UP'), chord(['LGUI', 'LSHFT'], 'DOWN')],
        [MAC_JETBRAINS_SHORTCUTS],
      ),
      shortcut(
        'jetbrains-rename',
        'Rename: Shift and F6',
        [chord(['LSHFT'], 'F6')],
        [MAC_JETBRAINS_SHORTCUTS],
        'The right hand holds Fn. The left hand holds Shift and presses F6.',
      ),
      shortcut(
        'mac-jetbrains-extract',
        'Make a variable, then a method',
        [chord(['LGUI', 'LALT'], 'V'), chord(['LGUI', 'LALT'], 'M')],
        [MAC_JETBRAINS_SHORTCUTS],
      ),
      shortcut(
        'mac-jetbrains-surround',
        'Surround with an if or a try',
        [chord(['LGUI', 'LALT'], 'T')],
        [MAC_JETBRAINS_SHORTCUTS],
      ),
      shortcut(
        'mac-jetbrains-extend',
        'Extend the selection, then shrink it',
        [chord(['LALT'], 'UP'), chord(['LALT'], 'DOWN')],
        [MAC_JETBRAINS_SHORTCUTS],
        'Each press selects a little more: the word, the expression, the line.',
      ),
    ],
  },
  {
    heading: 'Figma',
    text: [
      words`Figma builds with Cmd+Option: a frame, a component, the properties of a layer. Your right hand is often on the mouse here, but ${'LGUI'} is under its thumb: for every shortcut with Cmd it comes back for a moment.`,
      words`Only Shift alone stays with the left hand: the hold and the letter. The right one counts too.`,
    ],
    exercises: [
      shortcut(
        'mac-figma-actions',
        'Open the actions menu',
        [chord(['LGUI'], 'K')],
        [figma('23570416033943-Use-the-actions-menu-in-Figma-Design')],
      ),
      shortcut(
        'mac-figma-duplicate',
        'Duplicate',
        [chord(['LGUI'], 'D')],
        [figma('360041539473-Frames-in-Figma-Design')],
      ),
      shortcut(
        'mac-figma-group',
        'Group, then ungroup',
        [chord(['LGUI'], 'G'), chord(['LGUI', 'SHIFT'], 'G')],
        [figma('360039832054-The-difference-between-frames-and-groups')],
      ),
      shortcut(
        'mac-figma-frame',
        'Put a frame around the selection',
        [chord(['LGUI', 'LALT'], 'G')],
        [figma('360041539473-Frames-in-Figma-Design')],
      ),
      shortcut(
        'figma-auto-layout',
        'Add auto layout',
        [chord(['SHIFT'], 'A')],
        [figma('360040451373-Guide-to-auto-layout')],
      ),
      shortcut(
        'mac-figma-component',
        'Make a component',
        [chord(['LGUI', 'LALT'], 'K')],
        [figma('360038663154-Create-components-to-reuse-in-designs')],
      ),
      shortcut(
        'mac-figma-detach',
        'Detach the instance',
        [chord(['LGUI', 'LALT'], 'B')],
        [figma('360038665754-Detach-an-instance-from-the-component')],
      ),
      shortcut(
        'mac-figma-properties',
        'Copy the properties, then paste them',
        [chord(['LGUI', 'LALT'], 'C'), chord(['LGUI', 'LALT'], 'V')],
        [figma('4412765442967-Copy-and-paste-properties-between-layers')],
      ),
    ],
  },
  {
    heading: 'macOS',
    text: [
      words`The page cannot see these: do each one in macOS and come back.`,
      words`${'LGUI'} and ${'SPACE'} are one thumb each, so Spotlight opens programs, files and settings without a stretch.`,
    ],
    statements: [
      { key: 'LGUI', hand: 'right', finger: 'thumb' },
      { key: 'SPACE', hand: 'left', finger: 'thumb' },
    ],
    exercises: [
      takenByMac('mac-spotlight', 'Open Spotlight', chord(['LGUI'], 'SPACE'), {
        place: 'macOS',
        effect: 'open Spotlight',
        note: 'Press the same keys again to close it.',
      }),
      {
        id: 'mac-clipboard-history',
        kind: 'self-check',
        ask: 'Open the clipboard history',
        place: 'macOS',
        steps: [
          { text: 'Press Cmd+Space to open Spotlight, then Cmd+4.' },
          { text: 'The first time, macOS may ask whether to allow results from the clipboard. That is your choice.' },
          { text: 'If you allow it, what you copied before is in the list. Esc closes it.' },
        ],
        sources: [MAC_CLIPBOARD_HISTORY],
      },
      takenByMac('mac-finder-window', 'Open a new Finder window', chord(['LGUI'], 'N'), {
        place: 'the Finder',
        effect: 'open another window',
        note: 'Click the desktop first: in another program the same keys make something else.',
      }),
      takenByMac('mac-capture', 'Capture a part of the screen', chord(['LGUI', 'RSHFT'], 'N4'), {
        place: 'macOS',
        effect: 'start a screen capture',
        note: 'Press Esc to cancel the capture.',
      }),
      takenByMac('mac-force-quit', 'Open the list to force a program to quit', chord(['LGUI', 'LALT'], 'ESC'), {
        place: 'macOS',
        effect: 'open the Force Quit window',
        note: 'Only look at the list, and close it.',
      }),
      takenByMac('mac-close-window', 'Close a window', chord(['LGUI'], 'W'), {
        place: 'a window you do not need',
        effect: 'close this page',
        note: 'Open a Finder window and close that one.',
      }),
      takenByMac('mac-quit', 'Quit a program', chord(['LGUI'], 'Q'), {
        place: 'a program you do not need',
        effect: 'quit the browser',
        note: 'Closing the last window of a program does not quit it. This does.',
      }),
      takenByMac('mac-lock', 'Lock the computer', chord(['LCTRL', 'LGUI'], 'Q'), {
        place: 'macOS',
        effect: 'lock the computer',
        note: 'You will need your password to come back.',
      }),
    ],
  },
  {
    heading: 'Browser',
    text: [
      words`Tabs first. ${'T'} and ${'W'} are under the left hand, and the right thumb holds Cmd. Try the ones that open or close something in another Chrome window, so that this page stays.`,
    ],
    statements: [
      { key: 'T', hand: 'left' },
      { key: 'W', hand: 'left' },
    ],
    exercises: [
      elsewhere('mac-browser-new-tab', 'Open a new tab', chord(['LGUI'], 'T'), {
        place: 'another Chrome window',
        effect: 'open a tab over this one',
        source: MAC_CHROME_SHORTCUTS,
      }),
      elsewhere('mac-browser-next-tab', 'Go to the next tab', chord(['LGUI', 'LALT'], 'RIGHT'), {
        place: 'another Chrome window',
        effect: 'go to another tab',
        source: MAC_CHROME_SHORTCUTS,
      }),
      takenByMac('mac-browser-close-tab', 'Close the tab', chord(['LGUI'], 'W'), {
        place: 'another Chrome window',
        effect: 'close this page',
        source: MAC_CHROME_SHORTCUTS,
      }),
      elsewhere('mac-browser-reopen-tab', 'Open the closed tab again', chord(['LGUI', 'RSHFT'], 'T'), {
        place: 'another Chrome window',
        effect: 'open the tab you closed last',
        source: MAC_CHROME_SHORTCUTS,
      }),
      shortcut('mac-browser-address', 'Go to the address bar', [chord(['LGUI'], 'L')], [MAC_CHROME_SHORTCUTS]),
      elsewhere('mac-browser-reload', 'Reload without the cache', chord(['LGUI', 'RSHFT'], 'R'), {
        place: 'another Chrome window',
        effect: 'reload this page',
        source: MAC_CHROME_SHORTCUTS,
      }),
      elsewhere('mac-browser-back', 'Go back one page', chord(['LGUI'], 'LEFT'), {
        place: 'another Chrome window',
        effect: 'leave this page',
        source: MAC_CHROME_SHORTCUTS,
      }),
      shortcut(
        'mac-browser-tools',
        'Open the developer tools',
        [chord(['LGUI', 'LALT'], 'I')],
        [MAC_CHROME_SHORTCUTS],
      ),
    ],
  },
  {
    heading: 'From memory',
    text: [
      words`One from each place. Think of which hand holds before you press.`,
    ],
    exercises: [
      {
        ...shortcut(
          'mac-shortcuts-memory',
          'Undo, find, recent files, action, reformat, component',
          [
            chord(['LGUI'], 'Z'),
            chord(['LGUI'], 'F'),
            chord(['LGUI'], 'E'),
            chord(['LGUI', 'RSHFT'], 'A'),
            chord(['LGUI', 'LALT'], 'L'),
            chord(['LGUI', 'LALT'], 'K'),
          ],
          [
            MAC_SHORTCUTS,
            MAC_JETBRAINS_SHORTCUTS,
            figma('360038663154-Create-components-to-reuse-in-designs'),
          ],
        ),
        cue: 'from-memory',
      },
    ],
  },
];

export const shortcuts = (computer: Computer): Lesson => ({
  id: 'shortcuts',
  track: 'main',
  title: 'Shortcuts',
  needs: 'mouse',
  finishedApart: computer === 'mac',
  outcome: 'The shortcuts you use all day are in your hands again.',
  parts: forComputer(computer, { windows: WINDOWS_PARTS, mac: MAC_PARTS }),
});
