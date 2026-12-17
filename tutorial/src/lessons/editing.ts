import { forComputer } from '../computer/computer.ts';
import type { Computer } from '../computer/computer.ts';
import { MAC_PAGES_SHORTCUTS, MAC_SHORTCUTS } from './mac-sources.ts';
import { holding } from './steps.ts';
import { withHelp } from './text-help.ts';
import type { Exercise, Lesson } from './types.ts';
import { words } from './words.ts';

function lines(...text: string[]): string {
  return text.join('\n');
}

const WORD_JUMPS: Record<Computer, Exercise> = {
  windows: {
    id: 'word-jumps',
    kind: 'keys',
    ask: 'Jump by words, back and forth',
    steps: holding(['RCTRL'], 'LEFT', 'LEFT', 'RIGHT', 'RIGHT'),
  },
  mac: {
    id: 'mac-word-jumps',
    kind: 'keys',
    ask: 'Jump by words, back and forth',
    steps: holding(['LALT'], 'LEFT', 'LEFT', 'RIGHT', 'RIGHT'),
    sources: [MAC_SHORTCUTS],
  },
};

const SELECTING: Record<Computer, Exercise[]> = {
  windows: [
    {
      id: 'select-words',
      kind: 'keys',
      ask: 'Select by words: the right hand holds both',
      steps: holding(['RCTRL', 'RSHFT'], 'LEFT', 'LEFT', 'RIGHT', 'RIGHT'),
    },
    {
      id: 'select-lines',
      kind: 'keys',
      ask: 'Select to the start, to the end, and down',
      steps: [
        { held: ['RSHFT'], key: 'HOME' },
        { held: ['RSHFT'], key: 'END' },
        { held: ['LSHFT'], key: 'DOWN' },
      ],
    },
  ],
  mac: [
    {
      id: 'mac-select-words',
      kind: 'keys',
      ask: 'Select by words: each hand holds one',
      steps: holding(['LALT', 'RSHFT'], 'LEFT', 'LEFT', 'RIGHT', 'RIGHT'),
      sources: [MAC_SHORTCUTS],
    },
    {
      id: 'mac-select-lines',
      kind: 'keys',
      ask: 'Select to the start, to the end, and down',
      steps: [
        ...holding(['LGUI', 'RSHFT'], 'LEFT', 'RIGHT'),
        { held: ['LSHFT'], key: 'DOWN' },
      ],
      canBeTaken: true,
      sources: [MAC_SHORTCUTS],
    },
  ],
};

export const editing = (computer: Computer): Lesson => ({
  id: 'editing',
  track: 'main',
  title: 'Editing real text',
  needs: 'code-symbols',
  finishedApart: computer === 'mac',
  outcome: 'You can move, select, cut and fix text without reaching for the mouse.',
  parts: [
    {
      heading: 'Word by word',
      text: forComputer(computer, {
        windows: [
          words`Ctrl makes an arrow jump a whole word. ${'LEFT'} and ${'RIGHT'} are under your left hand, so hold the right ${'RCTRL'}.`,
          words`It also deletes whole words: the left ${'LCTRL'} with ${'BSPC'} removes the word before the cursor, the right ${'RCTRL'} with ${'DEL'} the word after it.`,
        ],
        mac: [
          words`${'LALT'} makes an arrow jump a whole word. It is under your left thumb, and ${'LEFT'} and ${'RIGHT'} are under the fingers of the same hand.`,
          words`It also deletes whole words: with ${'BSPC'} the word before the cursor, one thumb on each half, and with ${'DEL'} the word after it. ${'LALT'} and ${'DEL'} are both under your left thumb, so let your right hand help with that one.`,
        ],
      }),
      statements: [
        { key: 'LEFT', hand: 'left' },
        { key: 'RIGHT', hand: 'left' },
        { key: 'BSPC', hand: 'right' },
        { key: 'DEL', hand: 'left' },
      ],
      exercises: [
        WORD_JUMPS[computer],
        withHelp(
          computer,
          {
            id: 'edit-typo',
            kind: 'text',
            ask: 'Fix the name',
            start: 'const userNmae = input.value;',
            expected: 'const userName = input.value;',
            hint: 'Jump back by words until you are near the mistake.',
          },
          {
            windows: {
              solution: 'Right Ctrl with Left until the cursor is before "userNmae", then Right until it is after the N. Del twice, then type "am".',
            },
            mac: {
              solution: 'Option with Left until the cursor is before "userNmae", then Right until it is after the N. Del twice, then type "am".',
            },
          },
        ),
        withHelp(
          computer,
          {
            id: 'edit-word-before',
            kind: 'text',
            ask: 'Remove the repeated word in one press',
            start: 'return await await load();',
            cursor: 19,
            expected: 'return await load();',
          },
          {
            windows: {
              hint: 'Ctrl with Backspace.',
              solution: 'Left Ctrl with Backspace, once.',
            },
            mac: {
              hint: 'Option with Backspace.',
              solution: 'Option with Backspace, once.',
            },
          },
        ),
        withHelp(
          computer,
          {
            id: 'edit-word-after',
            kind: 'text',
            ask: 'Remove the first word in one press',
            start: 'await fetchUsers();',
            cursor: 0,
            expected: 'fetchUsers();',
          },
          {
            windows: {
              hint: 'Ctrl with Del.',
              solution: 'Right Ctrl with Del, once.',
            },
            mac: {
              ask: 'Remove the first word and the space after it',
              hint: 'Option with Del takes the word. Del alone takes the space.',
              solution: 'Option with Del, once. Let go of Option, then Del once more.',
              sources: [MAC_PAGES_SHORTCUTS],
            },
          },
        ),
      ],
    },
    {
      heading: 'Selecting',
      text: [
        words`Shift makes any move select. With ${'LEFT'} and ${'RIGHT'}, hold the right ${'RSHFT'}. With ${'UP'} and ${'DOWN'}, hold the left one.`,
        forComputer(computer, {
          windows: words`Shift with ${'HOME'} or ${'END'} selects to the start or the end of the line. Ctrl and Shift together select by words. What you type then replaces the selection.`,
          mac: words`${'LGUI'} and Shift with ${'LEFT'} or ${'RIGHT'} select to the start or the end of the line. ${'LALT'} and Shift together select by words. What you type then replaces the selection.`,
        }),
      ],
      statements: [
        { key: 'UP', hand: 'right' },
        { key: 'DOWN', hand: 'right' },
        { key: 'HOME', hand: 'left' },
        { key: 'END', hand: 'left' },
      ],
      exercises: [
        ...SELECTING[computer],
        withHelp(
          computer,
          {
            id: 'edit-replace-word',
            kind: 'text',
            ask: 'Make it a warning',
            start: "showMessage(text, 'error');",
            expected: "showMessage(text, 'warning');",
            hint: 'Go to the end of "error", select the word, and type over it.',
          },
          {
            windows: {
              solution: 'Left three times, then right Ctrl and right Shift with Left. Type "warning".',
            },
            mac: {
              solution: 'Left three times, then Option and right Shift with Left. Type "warning".',
            },
          },
        ),
        withHelp(
          computer,
          {
            id: 'edit-replace-end',
            kind: 'text',
            ask: 'Replace everything after the equals sign',
            start: 'const gap = small ? 4 : 8;',
            cursor: 12,
            expected: 'const gap = 12;',
            hint: 'The cursor is already in place. Select to the end of the line.',
          },
          {
            windows: {
              solution: 'Right Shift with End, then type "12;".',
            },
            mac: {
              solution: 'Cmd and right Shift with Right, then type "12;".',
            },
          },
        ),
      ],
    },
    {
      heading: 'Cut, copy and paste',
      text: [
        forComputer(computer, {
          windows: words`The letters are ${'X'}, ${'C'} and ${'V'}, under the left hand, so the right ${'RCTRL'} holds. To take a whole line, put the cursor at its start and use the left ${'LSHFT'} with ${'DOWN'}: that takes the line end too.`,
          mac: words`The letters are ${'X'}, ${'C'} and ${'V'}, under the left hand, so your right thumb holds ${'LGUI'}. To take a whole line, put the cursor at its start and use the left ${'LSHFT'} with ${'DOWN'}: that takes the line end too.`,
        }),
      ],
      statements: [
        { key: 'X', hand: 'left' },
        { key: 'C', hand: 'left' },
        { key: 'V', hand: 'left' },
      ],
      exercises: [
        withHelp(
          computer,
          {
            id: 'edit-move-line',
            kind: 'text',
            ask: 'Move the first line below the second',
            start: lines('render();', 'loadUsers();', 'trackVisit();'),
            cursor: 0,
            expected: lines('loadUsers();', 'render();', 'trackVisit();'),
            hint: 'Select the line with its line end, cut it, go down one line, paste.',
          },
          {
            windows: {
              solution: 'Left Shift with Down. Right Ctrl with X. Down. Right Ctrl with V.',
            },
            mac: {
              solution: 'Left Shift with Down. Cmd with X. Down. Cmd with V.',
            },
          },
        ),
        withHelp(
          computer,
          {
            id: 'edit-copy-line',
            kind: 'text',
            ask: 'Add a line for the bottom',
            start: lines('.page {', '  padding-top: 2rem;', '}'),
            cursor: 8,
            expected: lines('.page {', '  padding-top: 2rem;', '  padding-bottom: 2rem;', '}'),
            hint: 'Copy the line, paste it below, and change one word.',
          },
          {
            windows: {
              solution:
                'The cursor is at the start of the line. Left Shift with Down, right Ctrl with C, then V twice. In the second copy, replace "top" with "bottom".',
            },
            mac: {
              solution:
                'The cursor is at the start of the line. Left Shift with Down, Cmd with C, then V twice. In the second copy, replace "top" with "bottom".',
            },
          },
        ),
        withHelp(
          computer,
          {
            id: 'edit-swap-arguments',
            kind: 'text',
            ask: 'Swap width and height',
            start: 'resize(height, width);',
            expected: 'resize(width, height);',
            hint: 'Cut "width", paste it before "height", and move the comma.',
          },
          {
            windows: {
              solution:
                'Left twice, then right Ctrl and right Shift with Left: "width" is selected. Right Ctrl with X. Backspace twice. Right Ctrl with Left. Right Ctrl with V, then type a comma and a space.',
            },
            mac: {
              solution:
                'Left twice, then Option and right Shift with Left: "width" is selected. Cmd with X. Backspace twice. Option with Left. Cmd with V, then type a comma and a space.',
            },
          },
        ),
      ],
    },
    {
      heading: 'On your own',
      text: [
        words`Four small jobs without a list of keys. Any way that gives the right text is good. If you reach for the mouse, ask yourself which key would have done it.`,
      ],
      exercises: [
        withHelp(
          computer,
          {
            id: 'edit-rename',
            kind: 'text',
            ask: 'Rename list to users, three times',
            start: lines('const list = await load();', 'list.sort(byName);', 'return list;'),
            cursor: 0,
            expected: lines('const users = await load();', 'users.sort(byName);', 'return users;'),
            hint: 'Select each one and type over it.',
          },
          {
            windows: {
              solution:
                'Right Ctrl with Right goes to "list". With right Shift too, it selects the word and the space after it: type "users" and a space. The other two have no space after them.',
            },
            mac: {
              solution:
                'Option with Right goes to the end of "const", and Right steps over the space. Option and right Shift with Right select "list": type "users". For the other two, go to the word and press Right four times with Shift held.',
            },
          },
        ),
        {
          id: 'edit-quotes',
          kind: 'text',
          ask: 'Make the text a template string',
          start: "const title = 'Hello, ' + name;",
          expected: 'const title = `Hello, ${name}`;',
          hint: 'Start from the end of the line and work back.',
          solution:
            'Select from the end back to the first quote and type the new part: a backtick, "Hello, ", "${name}", a backtick and the semicolon.',
        },
        withHelp(
          computer,
          {
            id: 'edit-indent',
            kind: 'text',
            ask: 'Put the line inside an if',
            start: 'save(draft);',
            cursor: 0,
            expected: lines('if (isChanged) {', '  save(draft);', '}'),
            hint: 'Write the first line above, indent, then close the brace below.',
          },
          {
            windows: {
              solution: 'Type "if (isChanged) {", Enter and two spaces. Then End, Enter and the closing brace.',
            },
            mac: {
              solution: 'Type "if (isChanged) {", Enter and two spaces. Then Cmd+Right, Enter and the closing brace.',
            },
          },
        ),
        {
          id: 'edit-review',
          kind: 'text',
          ask: 'Fix the three mistakes',
          start: lines('export funtion sum(a: number, b: number {', '  return a + b', '}'),
          cursor: 0,
          expected: lines('export function sum(a: number, b: number) {', '  return a + b;', '}'),
          hint: 'One letter, one bracket and one semicolon are missing.',
          solution:
            '"function" needs its c. The closing parenthesis goes after the second "number". The semicolon goes after "b" in the second line.',
        },
      ],
    },
  ],
});
