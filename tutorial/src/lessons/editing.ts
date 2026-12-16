import { holding } from './steps.ts';
import type { Lesson } from './types.ts';
import { words } from './words.ts';

function lines(...text: string[]): string {
  return text.join('\n');
}

export const editing: Lesson = {
  id: 'editing',
  track: 'main',
  title: 'Editing real text',
  needs: 'code-symbols',
  outcome: 'You can move, select, cut and fix text without reaching for the mouse.',
  parts: [
    {
      heading: 'Word by word',
      text: [
        words`Ctrl makes an arrow jump a whole word. ${'LEFT'} and ${'RIGHT'} are under your left hand, so hold the right ${'RCTRL'}.`,
        words`It also deletes whole words: the left ${'LCTRL'} with ${'BSPC'} removes the word before the cursor, the right ${'RCTRL'} with ${'DEL'} the word after it.`,
      ],
      statements: [
        { key: 'LEFT', hand: 'left' },
        { key: 'RIGHT', hand: 'left' },
        { key: 'BSPC', hand: 'right' },
        { key: 'DEL', hand: 'left' },
      ],
      exercises: [
        {
          id: 'word-jumps',
          kind: 'keys',
          ask: 'Jump by words, back and forth',
          steps: holding(['RCTRL'], 'LEFT', 'LEFT', 'RIGHT', 'RIGHT'),
        },
        {
          id: 'edit-typo',
          kind: 'text',
          ask: 'Fix the name',
          start: 'const userNmae = input.value;',
          expected: 'const userName = input.value;',
          hint: 'Jump back by words until you are near the mistake.',
          solution: 'Right Ctrl with Left until the cursor is before "userNmae", then Right until it is after the N. Del twice, then type "am".',
        },
        {
          id: 'edit-word-before',
          kind: 'text',
          ask: 'Remove the repeated word in one press',
          start: 'return await await load();',
          cursor: 19,
          expected: 'return await load();',
          hint: 'Ctrl with Backspace.',
          solution: 'Left Ctrl with Backspace, once.',
        },
        {
          id: 'edit-word-after',
          kind: 'text',
          ask: 'Remove the first word in one press',
          start: 'await fetchUsers();',
          cursor: 0,
          expected: 'fetchUsers();',
          hint: 'Ctrl with Del.',
          solution: 'Right Ctrl with Del, once.',
        },
      ],
    },
    {
      heading: 'Selecting',
      text: [
        words`Shift makes any move select. With ${'LEFT'} and ${'RIGHT'}, hold the right ${'RSHFT'}. With ${'UP'} and ${'DOWN'}, hold the left one.`,
        words`Shift with ${'HOME'} or ${'END'} selects to the start or the end of the line. Ctrl and Shift together select by words. What you type then replaces the selection.`,
      ],
      statements: [
        { key: 'UP', hand: 'right' },
        { key: 'DOWN', hand: 'right' },
        { key: 'HOME', hand: 'left' },
        { key: 'END', hand: 'left' },
      ],
      exercises: [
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
        {
          id: 'edit-replace-word',
          kind: 'text',
          ask: 'Make it a warning',
          start: "showMessage(text, 'error');",
          expected: "showMessage(text, 'warning');",
          hint: 'Go to the end of "error", select the word, and type over it.',
          solution: 'Left three times, then right Ctrl and right Shift with Left. Type "warning".',
        },
        {
          id: 'edit-replace-end',
          kind: 'text',
          ask: 'Replace everything after the equals sign',
          start: 'const gap = small ? 4 : 8;',
          cursor: 12,
          expected: 'const gap = 12;',
          hint: 'The cursor is already in place. Select to the end of the line.',
          solution: 'Right Shift with End, then type "12;".',
        },
      ],
    },
    {
      heading: 'Cut, copy and paste',
      text: [
        words`The letters are ${'X'}, ${'C'} and ${'V'}, under the left hand, so the right ${'RCTRL'} holds. To take a whole line, put the cursor at its start and use the left ${'LSHFT'} with ${'DOWN'}: that takes the line end too.`,
      ],
      statements: [
        { key: 'X', hand: 'left' },
        { key: 'C', hand: 'left' },
        { key: 'V', hand: 'left' },
      ],
      exercises: [
        {
          id: 'edit-move-line',
          kind: 'text',
          ask: 'Move the first line below the second',
          start: lines('render();', 'loadUsers();', 'trackVisit();'),
          cursor: 0,
          expected: lines('loadUsers();', 'render();', 'trackVisit();'),
          hint: 'Select the line with its line end, cut it, go down one line, paste.',
          solution: 'Left Shift with Down. Right Ctrl with X. Down. Right Ctrl with V.',
        },
        {
          id: 'edit-copy-line',
          kind: 'text',
          ask: 'Add a line for the bottom',
          start: lines('.page {', '  padding-top: 2rem;', '}'),
          cursor: 8,
          expected: lines('.page {', '  padding-top: 2rem;', '  padding-bottom: 2rem;', '}'),
          hint: 'Copy the line, paste it below, and change one word.',
          solution:
            'The cursor is at the start of the line. Left Shift with Down, right Ctrl with C, then V twice. In the second copy, replace "top" with "bottom".',
        },
        {
          id: 'edit-swap-arguments',
          kind: 'text',
          ask: 'Swap width and height',
          start: 'resize(height, width);',
          expected: 'resize(width, height);',
          hint: 'Cut "width", paste it before "height", and move the comma.',
          solution:
            'Left twice, then right Ctrl and right Shift with Left: "width" is selected. Right Ctrl with X. Backspace twice. Right Ctrl with Left. Right Ctrl with V, then type a comma and a space.',
        },
      ],
    },
    {
      heading: 'On your own',
      text: [
        words`Four small jobs without a list of keys. Any way that gives the right text is good. If you reach for the mouse, ask yourself which key would have done it.`,
      ],
      exercises: [
        {
          id: 'edit-rename',
          kind: 'text',
          ask: 'Rename list to users, three times',
          start: lines('const list = await load();', 'list.sort(byName);', 'return list;'),
          cursor: 0,
          expected: lines('const users = await load();', 'users.sort(byName);', 'return users;'),
          hint: 'Select each one and type over it.',
          solution:
            'Right Ctrl with Right goes to "list". With right Shift too, it selects the word and the space after it: type "users" and a space. The other two have no space after them.',
        },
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
        {
          id: 'edit-indent',
          kind: 'text',
          ask: 'Put the line inside an if',
          start: 'save(draft);',
          cursor: 0,
          expected: lines('if (isChanged) {', '  save(draft);', '}'),
          hint: 'Write the first line above, indent, then close the brace below.',
          solution: 'Type "if (isChanged) {", Enter and two spaces. Then End, Enter and the closing brace.',
        },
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
};
