import type { Chord, KeyName, Modifier } from '../keyboard/index.ts';
import type { KeysExercise, Lesson, SelfCheckExercise } from './types.ts';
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

export const shortcuts: Lesson = {
  id: 'shortcuts',
  track: 'main',
  title: 'Shortcuts',
  needs: 'mouse',
  outcome: 'The shortcuts you use all day are in your hands again.',
  parts: [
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
  ],
};
