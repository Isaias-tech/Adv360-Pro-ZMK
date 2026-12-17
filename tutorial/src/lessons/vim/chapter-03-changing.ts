import type { Lesson } from '../types.ts';
import { lines, paragraph } from './text.ts';

export const vimChanging: Lesson = {
  id: 'vim-changing',
  track: 'vim',
  title: 'Vim 3: Changing text',
  needs: 'vim-moving',
  outcome: 'You change text with a verb and a motion, and repeat it with one key.',
  keyTable: [
    { keys: 'd', meaning: 'delete, up to where the next motion goes' },
    { keys: 'c', meaning: 'change: delete, then insert' },
    { keys: 'y', meaning: 'yank, which is Vim for copy' },
    { keys: 'dd cc yy', meaning: 'the same for whole lines' },
    { keys: 'D C', meaning: 'delete or change to the end of the line' },
    { keys: 'p P', meaning: 'put what you deleted or yanked, after or before' },
    { keys: 'A I', meaning: 'insert at the end or the start of the line' },
    { keys: 'o O', meaning: 'open a new line below or above' },
    { keys: 'r ~', meaning: 'replace one character, or change its case' },
    { keys: 'J gJ', meaning: 'join with the next line, with or without a space' },
    { keys: '>> <<', meaning: 'indent the line more or less' },
    { keys: 'gU gu', meaning: 'upper case, lower case, with a motion' },
    { keys: '.', meaning: 'do the last change again' },
  ],
  parts: [
    {
      heading: 'A verb and a motion',
      text: [
        paragraph(
          'This is the idea that makes Vim worth learning. `d` deletes, but it waits for a motion to ' +
            'know how far: `dw` up to the next word, `d$` to the end of the line, `dt)` up to the ' +
            'next closing parenthesis. Every motion of chapter 2 works.',
        ),
        paragraph(
          'A count goes in the middle or in front: `d3w` and `3dw` both delete three words. The verb ' +
            'twice means the line: `dd`, or `3dd` for three lines. `D` is short for `d$`.',
        ),
      ],
      exercises: [
        {
          id: 'vim-delete-words',
          kind: 'vim',
          ask: 'Cut the sentence down to: This is a small function that adds two numbers.',
          start: 'This is basically just a very simple and small function that really only adds two numbers.',
          expected: 'This is a small function that adds two numbers.',
          hint: 'Go to basically with 2w and delete two words with 2dw. Then go on to very.',
          solution: ['2w', '2dw', 'w', '3dw', '3w', '2dw'],
        },
        {
          id: 'vim-delete-up-to',
          kind: 'vim',
          ask: 'Keep only the first argument of both calls, and drop the comment',
          start: lines(
            'const sum = add(prices, taxes, discounts, coupons); // TODO: check this again with Ana',
            "const label = format(sum, 'EUR', locale, fallback, true);",
          ),
          expected: lines('const sum = add(prices);', 'const label = format(sum);'),
          fileType: 'typescript',
          hint: 'f and a comma, then dt) deletes up to the parenthesis. D deletes the rest of a line.',
          solution: ['f,', 'dt)', 'f;l', 'D', 'j0f,', 'dt)'],
        },
        {
          id: 'vim-delete-lines',
          kind: 'vim',
          ask: 'Delete the seven debugging lines',
          start: lines(
            'function applyDiscount(price: number, percent: number) {',
            "  console.log('applyDiscount');",
            '  console.log(price);',
            '  console.log(percent);',
            '  const discount = (price * percent) / 100;',
            '  console.log(discount);',
            '  const result = price - discount;',
            '  console.log(result);',
            "  console.log('done');",
            '  debugger;',
            '  return result;',
            '}',
          ),
          expected: lines(
            'function applyDiscount(price: number, percent: number) {',
            '  const discount = (price * percent) / 100;',
            '  const result = price - discount;',
            '  return result;',
            '}',
          ),
          fileType: 'typescript',
          hint: '3dd deletes three lines, starting with the one you are on.',
          solution: ['j3dd', 'jdd', 'j3dd'],
        },
      ],
    },
    {
      heading: 'Change: delete and type',
      text: [
        paragraph(
          '`c` takes a motion as `d` does, and leaves you in Insert mode. `cw` changes a word, `ct(` ' +
            'everything up to the parenthesis, `C` the rest of the line, `cc` the whole line. `cc` keeps ' +
            'the indent only if the setting `autoindent` is on, as it is in this course. The change ends ' +
            'with [ESC].',
        ),
        paragraph(
          'One exception to remember: `cw` stops at the end of the word and keeps the space, ' +
            'although `dw` takes it along.',
        ),
      ],
      exercises: [
        {
          id: 'vim-change-words',
          kind: 'vim',
          ask: 'Monday becomes Friday, nine becomes ten, small becomes large',
          start: 'On Monday the team meets at nine in the small room on the second floor.',
          expected: 'On Friday the team meets at ten in the large room on the second floor.',
          hint: 'Go to the start of the word with w and a count. Then cw, the new word, Esc.',
          solution: ['w', 'cwFriday<Esc>', '5w', 'cwten<Esc>', '3w', 'cwlarge<Esc>'],
        },
        {
          id: 'vim-change-up-to',
          kind: 'vim',
          ask: 'Make it the shorter version',
          start: lines(
            'const price = getPriceFromOldCatalogue(product, currency);',
            'const tax = price * 0.19 + handling + insurance + rounding;',
            'return { price: price, tax: tax, handling, insurance, rounding };',
          ),
          expected: lines(
            'const price = findPrice(product, currency);',
            'const tax = price * TAX_RATE;',
            'return { price, tax };',
          ),
          fileType: 'typescript',
          hint: 'ct( for the name of the function, C from the number on, cc for the last line.',
          solution: [
            '3w',
            'ct(findPrice<Esc>',
            'j0f0',
            'CTAX_RATE;<Esc>',
            'j',
            'ccreturn { price, tax };<Esc>',
          ],
        },
      ],
    },
    {
      heading: 'Put it somewhere else',
      text: [
        paragraph(
          'What `d` and `c` remove is kept, as with cut. `y` with a motion copies without removing. ' +
            '`p` puts it after the cursor and `P` before it. If it was a whole line, it goes on a ' +
            'line of its own, below or above.',
        ),
        paragraph(
          'So `ddp` moves a line down, `yyp` doubles one, and `xp` swaps two letters you typed in ' +
            'the wrong order.',
        ),
      ],
      exercises: [
        {
          id: 'vim-swap-letters',
          kind: 'vim',
          ask: 'Five words have two letters in the wrong order',
          start: 'Teh keybaord has taht ohter layuot.',
          expected: 'The keyboard has that other layout.',
          hint: 'Stand on the first letter of the wrong pair and press xp.',
          solution: ['l', 'xp', 'fa', 'xp', '2wl', 'xp', 'wl', 'xp', 'wfu', 'xp'],
        },
        {
          id: 'vim-move-lines',
          kind: 'vim',
          ask: 'Order the menu: Home, Work, Prices, About, Contact',
          start: lines(
            '<nav>',
            '  <a href="/contact">Contact</a>',
            '  <a href="/prices">Prices</a>',
            '  <a href="/about">About</a>',
            '  <a href="/">Home</a>',
            '  <a href="/work">Work</a>',
            '</nav>',
          ),
          expected: lines(
            '<nav>',
            '  <a href="/">Home</a>',
            '  <a href="/work">Work</a>',
            '  <a href="/prices">Prices</a>',
            '  <a href="/about">About</a>',
            '  <a href="/contact">Contact</a>',
            '</nav>',
          ),
          fileType: 'html',
          hint: 'Delete the three lines that come too early with two commands, and put them back lower.',
          solution: ['jdd', '3jp', '4k', '2dd', 'jp'],
        },
        {
          id: 'vim-copy-lines',
          kind: 'vim',
          ask: 'Add medium, 8px, and large, 16px',
          note: 'Copy the first line instead of typing it twice.',
          start: lines(':root {', '  --gap-small: 4px;', '}'),
          expected: lines(
            ':root {',
            '  --gap-small: 4px;',
            '  --gap-medium: 8px;',
            '  --gap-large: 16px;',
            '}',
          ),
          fileType: 'css',
          hint: 'yy, then 2p gives two copies. Change the words in each with cw.',
          solution: [
            'jyy2p',
            'fs',
            'cwmedium<Esc>',
            'f4',
            'cw8px<Esc>',
            'j0fs',
            'cwlarge<Esc>',
            'f4',
            'cw16px<Esc>',
          ],
        },
      ],
    },
    {
      heading: 'Insert where it counts',
      text: [
        paragraph(
          '`I` inserts at the start of the line, after the indent, and `A` at its end, from anywhere ' +
            'in the line. `o` opens a line below and `O` one above, with the same indent. With these ' +
            'you hardly ever walk to the place first.',
        ),
      ],
      exercises: [
        {
          id: 'vim-open-lines',
          kind: 'vim',
          ask: 'Export the function, add the comment, the guard and the semicolon',
          start: lines(
            'function average(numbers: number[]): number {',
            '  const count = numbers.length;',
            '  const sum = numbers.reduce((a, b) => a + b, 0);',
            '  return sum / count',
            '}',
          ),
          expected: lines(
            '// Throws when there are no numbers.',
            'export function average(numbers: number[]): number {',
            '  const count = numbers.length;',
            "  if (count === 0) throw new RangeError('No numbers');",
            '  const sum = numbers.reduce((a, b) => a + b, 0);',
            '  return sum / count;',
            '}',
          ),
          fileType: 'typescript',
          hint: 'I for export, O for the comment above, o for the guard below count, A for the semicolon.',
          solution: [
            'Iexport <Esc>',
            'O// Throws when there are no numbers.<Esc>',
            '2j',
            "oif (count === 0) throw new RangeError('No numbers');<Esc>",
            '2j',
            'A;<Esc>',
          ],
        },
      ],
    },
    {
      heading: 'Small repairs',
      text: [
        paragraph(
          '`r` and a character replaces the one under the cursor without entering Insert mode. `~` ' +
            'switches between upper and lower case. `gU` and `gu` do that for a motion: `gUw` for a ' +
            'word.',
        ),
        paragraph(
          '`J` joins the next line to this one, with a space where a space belongs; `gJ` never adds ' +
            'one. `>>` indents a line and `<<` takes the indent back. With a count, `3>>` does three ' +
            'lines.',
        ),
      ],
      exercises: [
        {
          id: 'vim-upper-case',
          kind: 'vim',
          ask: 'Write the three names in capitals, and 8080 instead of 3080',
          start: lines(
            'const max_connections = 20;',
            'const retry_delay_ms = 500;',
            'const default_port = 3080;',
          ),
          expected: lines(
            'const MAX_CONNECTIONS = 20;',
            'const RETRY_DELAY_MS = 500;',
            'const DEFAULT_PORT = 8080;',
          ),
          fileType: 'typescript',
          hint: 'gUw on a name changes all of it. j keeps you in the same column.',
          solution: ['w', 'gUw', 'j', 'gUw', 'j', 'gUw', 'f3', 'r8'],
        },
        {
          id: 'vim-join-indent',
          kind: 'vim',
          ask: 'Put the call on one line and indent the body',
          start: lines(
            'if (isReady) {',
            'start(',
            'options,',
            'onStarted,',
            'onFailed',
            ');',
            "log('started');",
            'isReady = false;',
            '}',
          ),
          expected: lines(
            'if (isReady) {',
            '  start(options, onStarted, onFailed);',
            "  log('started');",
            '  isReady = false;',
            '}',
          ),
          fileType: 'typescript',
          hint: 'gJ beside a parenthesis, J where a space belongs. Then 3>> for the three lines.',
          solution: ['j', 'gJ', 'J', 'J', 'gJ', '3>>'],
        },
      ],
    },
    {
      heading: 'Once more, with one key',
      text: [
        paragraph(
          '`.` does the last change again, wherever the cursor is now. A change is one command, such ' +
            'as `dw`, or everything from `A` to [ESC]. So make the change once in a way that fits the ' +
            'other places too: `A;` works on every line, however long it is.',
        ),
        paragraph(
          'Then one key moves and one key changes: `j.` for line after line, or `;.` after an `f`. ' +
            'If you overshoot, `u` takes back one step.',
        ),
      ],
      statements: [{ key: 'DOT', hand: 'right', finger: 'ring', place: 'row below home' }],
      exercises: [
        {
          id: 'vim-dot-lines',
          kind: 'vim',
          ask: 'End all nine lines with a semicolon',
          start: lines(
            "import { readFile } from 'node:fs/promises'",
            "import { join } from 'node:path'",
            "const folder = join(import.meta.dirname, 'data')",
            "const text = await readFile(join(folder, 'orders.csv'), 'utf8')",
            "const [head, ...rows] = text.trim().split('\\n')",
            "const names = head.split(',')",
            "const orders = rows.map((row) => row.split(','))",
            'console.log(names)',
            'console.log(orders.length)',
          ),
          expected: lines(
            "import { readFile } from 'node:fs/promises';",
            "import { join } from 'node:path';",
            "const folder = join(import.meta.dirname, 'data');",
            "const text = await readFile(join(folder, 'orders.csv'), 'utf8');",
            "const [head, ...rows] = text.trim().split('\\n');",
            "const names = head.split(',');",
            "const orders = rows.map((row) => row.split(','));",
            'console.log(names);',
            'console.log(orders.length);',
          ),
          fileType: 'typescript',
          hint: 'A; and Esc on the first line. After that only j and the dot.',
          solution: ['A;<Esc>', 'j.', 'j.', 'j.', 'j.', 'j.', 'j.', 'j.', 'j.'],
        },
        {
          id: 'vim-dot-find',
          kind: 'vim',
          ask: 'Replace the single quotes with double ones',
          start: "const words = ['near', 'far', 'thumb', 'layer', 'chord'];",
          expected: 'const words = ["near", "far", "thumb", "layer", "chord"];',
          fileType: 'json',
          hint: 'f and a quote finds the first one, r and a double quote replaces it. Then ; and the dot.',
          solution: ["f'", 'r"', ';.', ';.', ';.', ';.', ';.', ';.', ';.', ';.', ';.'],
        },
        {
          id: 'vim-dot-words',
          kind: 'vim',
          ask: 'Change every var to const',
          note: 'The lines between them stay as they are.',
          start: lines(
            "var button = document.querySelector('button');",
            "var dialog = document.querySelector('dialog');",
            '',
            "button.addEventListener('click', () => {",
            '  var form = dialog.querySelector("form");',
            '  var field = form.elements[0];',
            '  dialog.showModal();',
            '  field.focus();',
            '});',
            '',
            "var closers = dialog.querySelectorAll('.close');",
          ),
          expected: lines(
            "const button = document.querySelector('button');",
            "const dialog = document.querySelector('dialog');",
            '',
            "button.addEventListener('click', () => {",
            '  const form = dialog.querySelector("form");',
            '  const field = form.elements[0];',
            '  dialog.showModal();',
            '  field.focus();',
            '});',
            '',
            "const closers = dialog.querySelectorAll('.close');",
          ),
          fileType: 'javascript',
          hint: 'cw and the new word once. Then go to the next var and press the dot.',
          solution: ['cwconst<Esc>', 'j0.', '3j^.', 'j^.', 'G0.'],
        },
      ],
    },
  ],
};
