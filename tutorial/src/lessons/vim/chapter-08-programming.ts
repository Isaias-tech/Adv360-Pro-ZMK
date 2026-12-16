import { forComputer } from '../../computer/computer.ts';
import type { Computer } from '../../computer/computer.ts';
import type { Lesson } from '../types.ts';
import { pasteAdvice, practiceFolder, startVim } from './practice-folder.ts';
import { lines, paragraph } from './text.ts';

export const vimProgramming = (computer: Computer): Lesson => ({
  id: 'vim-programming',
  track: 'vim',
  title: 'Vim 8: Programming',
  needs: 'vim-files',
  outcome: 'You follow code, run it, and go from error to error without leaving Vim.',
  keyTable: [
    { keys: '12G20|', meaning: 'line 12, column 20' },
    { keys: '= gg=G', meaning: 'correct the indent: with a motion, of the whole file' },
    { keys: '<C-n> <C-p>', meaning: 'while inserting: complete the word, go through the list' },
    { keys: '<C-x><C-f>', meaning: 'while inserting: complete the name of a file' },
    { keys: 'gd', meaning: 'to where the name under the cursor is declared, in this file' },
    { keys: 'gf', meaning: 'open the file whose name is under the cursor' },
    { keys: ':vimgrep /a/ **/*.ts', meaning: 'search many files, results go to the quickfix list' },
    { keys: ':make', meaning: 'run a program, its errors go to the quickfix list' },
    { keys: ':cn :cp :copen', meaning: 'next result, the one before, the whole list' },
    { keys: ':cdo', meaning: 'run a command at every result' },
    { keys: 'zM zR za', meaning: 'close all folds, open all, toggle this one' },
    { keys: ']c [c do dp', meaning: 'comparing: next and last difference, take it, give it' },
    { keys: ':!command', meaning: 'run a command in the shell; % is this file' },
    { keys: ':terminal', meaning: 'a shell in a window' },
  ],
  parts: [
    {
      heading: 'Straight to the error',
      text: [
        paragraph(
          'Compilers name a line and a column, such as `cart.ts:12:20`. You know `12G` for the line. A ' +
            'number and `|` go to the column. `|` is [BSLH] under your right little finger, in the row ' +
            'above home, with the left Shift.',
        ),
      ],
      statements: [{ key: 'BSLH', hand: 'right', finger: 'pinky', place: 'row above home' }],
      exercises: [
        {
          id: 'vim-error-position',
          kind: 'vim',
          ask: 'Fix the errors at 3:31, 12:15 and 16:16',
          note: 'They are three misspelled names: amount, subtotal and shipping.',
          start: lines(
            'export function subtotal(items: Item[]): number {',
            '  return items.reduce(',
            '    (sum, item) => sum + item.amuont * item.price,',
            '    0,',
            '  );',
            '}',
            '',
            'export function total(items: Item[], country: Country): number {',
            '  if (items.length === 0) {',
            '    return 0;',
            '  }',
            '  const sum = subtotl(items) + packaging(items);',
            '  if (sum > FREE_FROM) {',
            '    return sum;',
            '  }',
            '  return sum + shiping(sum, country);',
            '}',
          ),
          expected: lines(
            'export function subtotal(items: Item[]): number {',
            '  return items.reduce(',
            '    (sum, item) => sum + item.amount * item.price,',
            '    0,',
            '  );',
            '}',
            '',
            'export function total(items: Item[], country: Country): number {',
            '  if (items.length === 0) {',
            '    return 0;',
            '  }',
            '  const sum = subtotal(items) + packaging(items);',
            '  if (sum > FREE_FROM) {',
            '    return sum;',
            '  }',
            '  return sum + shipping(sum, country);',
            '}',
          ),
          fileType: 'typescript',
          hint: '3G31| puts you on the first one. ciw changes the name.',
          solution: [
            '3G31|',
            'ciwamount<Esc>',
            '12G15|',
            'ciwsubtotal<Esc>',
            '16G16|',
            'ciwshipping<Esc>',
          ],
        },
        {
          id: 'vim-wrap-block',
          kind: 'vim',
          ask: 'Run the three steps only when the build is for production',
          note: "The line above is if (mode === 'production') {, and the steps are indented.",
          start: lines(
            'export async function build(mode: string) {',
            '  await clean(OUTPUT);',
            '  await compile(SOURCES, OUTPUT);',
            '  await minify(OUTPUT);',
            '  await compress(OUTPUT);',
            "  await upload(OUTPUT, 'cdn');",
            "  log('done');",
            '}',
          ),
          expected: lines(
            'export async function build(mode: string) {',
            '  await clean(OUTPUT);',
            '  await compile(SOURCES, OUTPUT);',
            "  if (mode === 'production') {",
            '    await minify(OUTPUT);',
            '    await compress(OUTPUT);',
            "    await upload(OUTPUT, 'cdn');",
            '  }',
            "  log('done');",
            '}',
          ),
          fileType: 'typescript',
          hint:
            'Add the first and the last line with o while the steps are not indented yet. Then ' +
            '3>> on them.',
          solution: ['3G', "oif (mode === 'production') {<Esc>", '3j', 'o}<Esc>', '3k', '3>>'],
        },
      ],
    },
    {
      heading: 'Indent and complete',
      text: [
        paragraph(
          'Vim knows how to indent most languages. `=` with a motion corrects the indent: `==` this ' +
            'line, `=i{` a block, `gg=G` the whole file.',
        ),
        paragraph(
          'While you insert, Ctrl with n completes the word from what is in your open files, and Ctrl ' +
            'with p looks backwards. Ctrl with x starts other kinds: then Ctrl with f is for the name ' +
            'of a file. ' +
            forComputer(computer, {
              windows: 'In Chrome, Ctrl+N opens a window, so this is for the real Vim.',
              mac: 'This is for the real Vim.',
            }),
        ),
      ],
      exercises: [
        {
          id: 'vim-indent-complete',
          kind: 'self-check',
          ask: 'Indent a file, then write one line with completion only',
          place: 'Vim in Git Bash',
          steps: [
            { text: `Paste this in Git Bash. ${pasteAdvice[computer]}` },
            {
              command: practiceFolder('indent', {
                'settings.json': ['{}'],
                'report.js': [
                  'function printDailyReport(orders) {',
                  'for (const order of orders) {',
                  'if (order.paid) {',
                  'console.log(order.id);',
                  '}',
                  '}',
                  '}',
                ],
              }),
            },
            { command: startVim('report.js') },
            { text: 'Type gg=G. The whole file has its indent.' },
            {
              text:
                'Press G, then o. Type pr and press Ctrl+N: printDailyReport. Add a parenthesis ' +
                'and a quote.',
            },
            {
              text:
                'Now type ./s and press Ctrl+X, then Ctrl+F: the name of the file. Close with a ' +
                'quote and );',
            },
            { text: 'Save and quit. Then look:' },
            { command: 'cat report.js' },
            {
              text:
                "The last line is printDailyReport('./settings.json'); and console.log has six " +
                "spaces in front.",
            },
          ],
        },
      ],
    },
    {
      heading: 'Follow a name',
      text: [
        paragraph(
          '`gd` goes to the place in this file where the name under the cursor is declared. `gf` opens ' +
            'the file whose name is under the cursor, such as the one in an import. Both are long ' +
            'jumps, so Ctrl with o brings you back, also from another file.',
        ),
        paragraph(
          'To reach a declaration in any file, Vim uses tags: a list of names made by a program ' +
            'called ctags. Then Ctrl with the closing square bracket jumps to it and Ctrl with t comes ' +
            'back. ' +
            forComputer(computer, {
              windows: 'ctags does not come with Git, so this course does not practise it. ',
              mac:
                'The ctags of macOS was made for C and finds only some of the names in JavaScript, so ' +
                'this course does not practise it. ',
            }) +
            'Vim uses the same two keys in its help, where you meet them in chapter 9.',
        ),
      ],
      exercises: [
        {
          id: 'vim-follow',
          kind: 'self-check',
          ask: 'Find the wrong number behind two names',
          place: 'Vim in Git Bash',
          steps: [
            { text: 'Paste this in Git Bash.' },
            {
              command: practiceFolder('follow', {
                'invoice.js': [
                  "import { taxRate } from './config/tax.js';",
                  '',
                  'const daysToPay = 3;',
                  '',
                  'export function invoice(order) {',
                  '  const tax = order.sum * taxRate;',
                  '  const due = order.date + daysToPay;',
                  '  return { order, tax, due };',
                  '}',
                ],
                'config/tax.js': ['export const taxRate = 1.9;'],
              }),
            },
            { command: startVim('invoice.js') },
            { text: 'Go to daysToPay in line 7 and press gd. Change 3 to 30. Ctrl+O takes you back.' },
            { text: 'Go to the path in line 1 and press gf. Change 1.9 to 0.19. Ctrl+O takes you back.' },
            { text: 'Save both with :wa and quit with :qa. Then look:' },
            { command: "grep -rhE '= (30|0.19);' ." },
            { text: 'It prints two lines.' },
          ],
        },
      ],
    },
    {
      heading: 'The quickfix list',
      text: [
        paragraph(
          'The quickfix list is a list of places in files. `:vimgrep /TODO/ **/*.js` fills it with every ' +
            'match below this folder. `:cn` goes to the next one, `:cp` back, `:copen` shows them all, ' +
            'and Enter on a line goes there. `:cdo` runs a command at each of them.',
        ),
        paragraph(
          '`:make` fills it from a program: your tests, a linter or a compiler. The option `makeprg` ' +
            'says which, and Vim reads lines such as `cart.js:12: message`. For some tools Vim already ' +
            'knows the program and its format: `:compiler tsc` and `:compiler eslint` set both.',
        ),
      ],
      exercises: [
        {
          id: 'vim-quickfix-search',
          kind: 'self-check',
          ask: 'Visit every match, then change them all',
          place: 'Vim in Git Bash',
          steps: [
            { text: 'Paste this in Git Bash.' },
            {
              command: practiceFolder('quickfix', {
                'src/cart.js': ["log('cart opened');", 'open();', "log('cart ready');"],
                'src/mail/send.js': ['send();', "log('mail sent');"],
                'src/math.js': ['export const logarithm = Math.log;'],
              }),
            },
            { command: startVim('src/cart.js') },
            { text: "Type :vimgrep /\\<log('/ **/*.js and Enter. You are at the first of three matches." },
            { text: 'Type :copen and Enter to see the list. Go to the last line and press Enter.' },
            { text: "Type :cdo s/log/debug/ | update and Enter. Then quit with :qa." },
            { command: "grep -rh debug src | wc -l; cat src/math.js" },
            { text: 'It prints 3, and math.js still says logarithm and Math.log.' },
          ],
        },
        {
          id: 'vim-make',
          kind: 'self-check',
          ask: 'Run a failing program until it passes',
          place: 'Vim in Git Bash',
          steps: [
            { text: 'Paste this in Git Bash.' },
            {
              command: practiceFolder('make', {
                'price.mjs': [
                  'export function total(items) {',
                  '  let sum = 0;',
                  '  for (const item of items) {',
                  '    sum += item.price;',
                  '  }',
                  '  return sum;',
                  '}',
                  '',
                  'export function shipping(sum) {',
                  '  return sum < 50 ? 0 : 5;',
                  '}',
                ],
                'check.mjs': [
                  "import { shipping, total } from './price.mjs';",
                  '',
                  'const errors = [];',
                  'if (total([{ price: 10, amount: 3 }]) !== 30) {',
                  "  errors.push('price.mjs:4: three pens of 10 should cost 30');",
                  '}',
                  'if (shipping(60) !== 0 || shipping(20) !== 5) {',
                  "  errors.push('price.mjs:10: shipping is free from 50 on, and costs 5 below');",
                  '}',
                  "console.log(errors.join('\\n') || 'All checks pass');",
                  'process.exitCode = errors.length;',
                ],
              }),
            },
            { command: startVim('price.mjs') },
            { text: 'Type :set makeprg=node\\ check.mjs and Enter. The backslash keeps the space.' },
            {
              text:
                'Type :make and Enter, and Enter again. You are at the first error. :cn shows the ' +
                'second.',
            },
            { text: 'Correct both lines, save with :w, and run :make again.' },
            { text: 'When it says "All checks pass", quit with :q. To be sure:' },
            { command: 'node check.mjs' },
          ],
        },
      ],
    },
    {
      heading: 'Folding and comparing',
      text: [
        paragraph(
          'A fold hides lines behind one. With `:set foldmethod=indent` Vim folds by indent: `zM` closes ' +
            'everything, which gives you the outline of a file, `zR` opens everything, and `za` opens or ' +
            'closes the one under the cursor.',
        ),
        paragraph(
          '`vim -d one two` shows two files side by side and colours what differs. `]c` goes to the next ' +
            'difference and `[c` back. `do`, diff obtain, takes the text from the other file, and `dp`, ' +
            'diff put, gives yours to the other.',
        ),
      ],
      exercises: [
        {
          id: 'vim-fold-compare',
          kind: 'self-check',
          ask: 'Take one change from the other version, and give it another',
          place: 'Vim in Git Bash',
          steps: [
            { text: 'Paste this in Git Bash.' },
            {
              command: practiceFolder('compare', {
                'mine.css': [
                  '.button {',
                  '  padding: 8px;',
                  '  border: 0;',
                  '}',
                  '',
                  '.card {',
                  '  margin: 0;',
                  '  color: black;',
                  '  display: grid;',
                  '  gap: 8px;',
                  '}',
                  '',
                  '.footer {',
                  '  color: white;',
                  '}',
                ],
                'theirs.css': [
                  '.button {',
                  '  padding: 12px;',
                  '  border: 0;',
                  '}',
                  '',
                  '.card {',
                  '  margin: 0;',
                  '  color: black;',
                  '  display: grid;',
                  '  gap: 8px;',
                  '}',
                  '',
                  '.footer {',
                  '  color: gray;',
                  '}',
                ],
              }),
            },
            { command: startVim('mine.css') },
            {
              text:
                'Type :set foldmethod=indent and Enter. Try zM, zR, and za on one of the rules. ' +
                'Quit with :q.',
            },
            { command: startVim('-d mine.css theirs.css') },
            { text: 'You are in mine.css. Press gg and ]c for the padding: do takes their 12px.' },
            { text: 'Press ]c again, for the colour of the footer: dp gives them your white.' },
            { text: 'Save both and quit with :wqa. Then compare:' },
            { command: 'diff mine.css theirs.css && grep -E "12px|white" mine.css' },
            { text: 'It prints the two lines with 12px and white, and no difference.' },
          ],
        },
      ],
    },
    {
      heading: 'The shell, without leaving',
      text: [
        paragraph(
          '`:!` runs one command and shows what it prints. `%` in it is the current file, so `:!node %` runs ' +
            'what you are writing.',
        ),
        paragraph(
          '`:terminal` opens a shell in a window of its own. There your keys go to the shell. Ctrl with w ' +
            'works as between any windows. Ctrl with w and then a capital `N` gives you Normal mode, to ' +
            'search and yank what was printed, and `i` goes back to the shell. `exit` closes it.',
        ),
      ],
      exercises: [
        {
          id: 'vim-terminal',
          kind: 'self-check',
          ask: 'Run a program in both ways, and bring its output into the file',
          place: 'Vim in Git Bash',
          steps: [
            { text: 'Paste this in Git Bash.' },
            {
              command: practiceFolder('terminal', {
                'answer.mjs': ["console.log('The answer is', 6 * 7);"],
              }),
            },
            { command: startVim('answer.mjs') },
            { text: 'Type :!node % and Enter. Enter brings you back.' },
            { text: 'Type :terminal and Enter. In it, type node answer.mjs and Enter.' },
            {
              text:
                'Press Ctrl+W, then N. Go to the line with the answer and yank it with yy. Press ' +
                'i, type exit, Enter.',
            },
            { text: 'Press G and p, then I and // with a space, then Esc. Save and quit with :wq.' },
            { command: 'node answer.mjs; tail -n 1 answer.mjs' },
            { text: 'It prints The answer is 42, and the same again as a comment.' },
          ],
        },
      ],
    },
  ],
});
