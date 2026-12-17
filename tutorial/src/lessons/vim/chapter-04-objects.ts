import type { Computer } from '../../computer/computer.ts';
import type { Lesson } from '../types.ts';
import { pasteAdvice, practiceFolder, startVim } from './practice-folder.ts';
import { lines, paragraph } from './text.ts';

export const vimObjects = (computer: Computer): Lesson => ({
  id: 'vim-objects',
  track: 'vim',
  title: 'Vim 4: Text objects and selections',
  needs: 'vim-changing',
  outcome: 'You change a word, a string, a block or a column without walking to its edge.',
  keyTable: [
    { keys: 'iw aw', meaning: 'the word; the word and its space' },
    { keys: 'i" a"', meaning: 'inside the quotes; with the quotes. Also \' and `' },
    { keys: 'i( a(', meaning: 'inside the brackets; with them. Also [ { <' },
    { keys: 'it at', meaning: 'inside the HTML tag; with the tag' },
    { keys: 'ip ap', meaning: 'the paragraph; with the empty line after it' },
    { keys: 'v', meaning: 'select characters' },
    { keys: 'V', meaning: 'select lines' },
    { keys: '<C-v>', meaning: 'select a block of columns' },
    { keys: 'o', meaning: 'with a selection: go to its other end' },
    { keys: 'I A', meaning: 'with a block: insert before or after it on every line' },
    { keys: 'gv', meaning: 'the last selection again' },
  ],
  parts: [
    {
      heading: 'Inside and around',
      text: [
        paragraph(
          'With a motion you start at the edge of what you change. A text object needs no edge: ' +
            'anywhere in a word, `ciw` changes the whole word. `i` is inside, `a` is around, and what ' +
            'follows says which thing.',
        ),
        paragraph(
          'For a word, around means with its space. So `daw` leaves the sentence correct, and `ciw` is ' +
            'right when another word takes its place. Text objects only work after a verb or in a ' +
            'selection: `iw` alone would start inserting.',
        ),
      ],
      exercises: [
        {
          id: 'vim-around-word',
          kind: 'vim',
          ask: 'Delete really, actually, directly and one the',
          note: 'You start in the middle of really.',
          start: 'The really important settings are actually stored directly in the the keyboard.',
          cursor: { line: 1, column: 8 },
          expected: 'The important settings are stored in the keyboard.',
          hint: 'daw wherever you are in the word. f and a letter brings you into the next one.',
          solution: ['daw', 'fc', 'daw', 'fc', 'daw', 'w', 'daw'],
        },
        {
          id: 'vim-inside-word',
          kind: 'vim',
          ask: 'Make it: const user = await fetchUser(id);',
          note: 'You start in the middle of the long name.',
          start: 'const responseData = await fetchUserFromServer(id, optionsForRequest);',
          cursor: { line: 1, column: 36 },
          expected: 'const user = await fetchUser(id);',
          fileType: 'typescript',
          hint: 'ciw for both names. dt) from the comma for the argument.',
          solution: ['ciwfetchUser<Esc>', 'f,', 'dt)', '0w', 'ciwuser<Esc>'],
        },
      ],
    },
    {
      heading: 'Quotes and brackets',
      text: [
        paragraph(
          '`ci"` changes a string and keeps its quotes. If the cursor is before the string, it takes ' +
            'the next one on the line. `ci(` does the same for arguments, `ci[` for a list and `ci{` ' +
            'for a block, over as many lines as it takes.',
        ),
        paragraph(
          'For brackets the cursor may be anywhere between them. The nearest pair around it counts. ' +
            'The opening and the closing one mean the same: `di(` is `di)`. `ca{` changes the braces too.',
        ),
      ],
      exercises: [
        {
          id: 'vim-inside-quotes',
          kind: 'vim',
          ask: 'Class link, address /docs, title Documentation',
          start:
            '<a class="link link-old" href="http://example.com/old/page.html" title="Old page">Read more</a>',
          expected: '<a class="link" href="/docs" title="Documentation">Read more</a>',
          fileType: 'html',
          hint: 'ci" works from the start of the line. Get into the next string with f and a letter.',
          solution: ['ci"link<Esc>', 'f/', 'ci"/docs<Esc>', 'fO', 'ci"Documentation<Esc>'],
        },
        {
          id: 'vim-inside-brackets',
          kind: 'vim',
          ask: 'Shorten the call and the list, empty the filter, and call defaults() for the options',
          start: lines(
            'const total = calculate(items.map((item) => item.price), taxes, discounts);',
            "const sizes = ['xs', 's', 'm', 'l', 'xl', 'xxl'];",
            '',
            "const filter = { status: 'open', owner: 'ana', year: 2024 };",
            '',
            'const options = {',
            '  limit: 20,',
            "  sort: 'date',",
            '  descending: true,',
            '};',
          ),
          expected: lines(
            'const total = calculate(prices);',
            'const sizes = [...ALL_SIZES];',
            '',
            'const filter = {};',
            '',
            'const options = defaults();',
          ),
          fileType: 'typescript',
          hint:
            'ci( and ci[ from anywhere between the brackets, di{ for the filter. ca{ takes the ' +
            'braces of the options along.',
          solution: ['f(', 'ci(prices<Esc>', 'j', 'ci[...ALL_SIZES<Esc>', '2j', 'di{', '3j', 'ca{defaults()<Esc>'],
        },
      ],
    },
    {
      heading: 'Tags and paragraphs',
      text: [
        paragraph(
          '`cit` changes what is between an opening and a closing tag, `dat` deletes the element with ' +
            'its tags. For Vim a paragraph is everything between two empty lines, so in code `dap` ' +
            'mostly takes one function or one rule, with the empty line after it.',
        ),
      ],
      exercises: [
        {
          id: 'vim-around-paragraph',
          kind: 'vim',
          ask: 'Move the whole function round to the top',
          note: 'You start somewhere inside it.',
          start: lines(
            'export function total(items: Item[]): number {',
            '  const sum = subtotal(items);',
            '  return round(sum + shipping(sum));',
            '}',
            '',
            'export function shipping(sum: number): number {',
            '  return sum > 50 ? 0 : 4.95;',
            '}',
            '',
            'export function round(amount: number): number {',
            '  const cents = amount * 100;',
            '  return Math.round(cents) / 100;',
            '}',
            '',
            'export function subtotal(items: Item[]): number {',
            '  return items.reduce((sum, item) => sum + item.price, 0);',
            '}',
          ),
          cursor: { line: 11, column: 9 },
          expected: lines(
            'export function round(amount: number): number {',
            '  const cents = amount * 100;',
            '  return Math.round(cents) / 100;',
            '}',
            '',
            'export function total(items: Item[]): number {',
            '  const sum = subtotal(items);',
            '  return round(sum + shipping(sum));',
            '}',
            '',
            'export function shipping(sum: number): number {',
            '  return sum > 50 ? 0 : 4.95;',
            '}',
            '',
            'export function subtotal(items: Item[]): number {',
            '  return items.reduce((sum, item) => sum + item.price, 0);',
            '}',
          ),
          fileType: 'typescript',
          hint: 'dap takes it with one empty line. A capital P puts it above the first line.',
          solution: ['dap', 'gg', 'P'],
        },
        {
          id: 'vim-inside-tags',
          kind: 'self-check',
          ask: 'Change the text of two links, and delete an element',
          note: 'The editor in this page cannot read HTML tags. Vim can.',
          place: 'Vim in Git Bash',
          steps: [
            { text: `Paste this in Git Bash. ${pasteAdvice[computer]}` },
            {
              command: practiceFolder('tags', {
                'menu.html': [
                  '<ul class="menu">',
                  '  <li><a href="/">Start page of the old site</a></li>',
                  '  <li><a href="/work">My <strong>work</strong> so far</a></li>',
                  '  <li><a href="/shop">Shop</a><small class="note">(beta)</small></li>',
                  '</ul>',
                ],
              }),
            },
            { command: startVim('menu.html') },
            { text: 'Press j, then fS to stand in the text of the first link. Type cit, Home and Esc.' },
            {
              text:
                'Press j, then fM. Type cit, Work and Esc. Inside strong, only the word work would ' +
                'have changed: the nearest tag counts.',
            },
            { text: 'Press j, then f( to stand in (beta). dat deletes the small element.' },
            { text: 'Save and quit with :wq and Enter. Then look:' },
            { command: 'cat menu.html' },
            { text: 'The three links say Home, Work and Shop, and nothing follows Shop.' },
          ],
        },
      ],
    },
    {
      heading: 'Select first, then act',
      text: [
        paragraph(
          'When no motion or object fits, select. `v` starts a selection of characters and `V` one of ' +
            'whole lines. Every motion makes it longer, and `o` jumps to its other end. Then one key ' +
            'acts on it: `d`, `c`, `y`, `>`, `J`, `U`. [ESC] gives it up, `gv` brings it back.',
        ),
        paragraph(
          'A verb with a motion is still better when there is one: the dot can repeat `ciw` anywhere, ' +
            'but a selection it repeats only for the same amount of text.',
        ),
      ],
      exercises: [
        {
          id: 'vim-visual-characters',
          kind: 'vim',
          ask: 'Delete the part in parentheses',
          start: lines(
            'The page saves your progress (this came later, when somebody',
            'asked for it in the second week) after each exercise.',
          ),
          expected: 'The page saves your progress after each exercise.',
          hint: 'v on the first parenthesis, move until the space after the second one is in, then d.',
          solution: ['f(', 'vj0f)l', 'd'],
        },
        {
          id: 'vim-visual-lines',
          kind: 'vim',
          ask: 'Indent the body of try, and delete the DEBUG block',
          start: lines(
            'export async function load(path: string) {',
            '  try {',
            "  const text = await readFile(path, 'utf8');",
            "  const rows = text.trim().split('\\n');",
            '  for (const row of rows) {',
            '    check(row);',
            '  }',
            '  return rows.map(parse);',
            '  } catch (error) {',
            '    if (DEBUG) {',
            '      console.error(path);',
            '      console.error(error);',
            '      console.trace();',
            '    }',
            '    return [];',
            '  }',
            '}',
          ),
          expected: lines(
            'export async function load(path: string) {',
            '  try {',
            "    const text = await readFile(path, 'utf8');",
            "    const rows = text.trim().split('\\n');",
            '    for (const row of rows) {',
            '      check(row);',
            '    }',
            '    return rows.map(parse);',
            '  } catch (error) {',
            '    return [];',
            '  }',
            '}',
          ),
          fileType: 'typescript',
          hint: 'V and 5j, then >. On the if line: f{, then V and % select down to the closing brace.',
          solution: ['2j', 'V5j', '>', '10Gf{', 'V%', 'd'],
        },
      ],
    },
    {
      heading: 'Columns',
      text: [
        paragraph(
          'Ctrl with v selects a block: the same columns on many lines. V is under your left index ' +
            'finger, so hold the right [RCTRL]. Some terminals keep Ctrl+V for pasting; there, Ctrl ' +
            'with q does the same.',
        ),
        paragraph(
          'With a block, `I` inserts before it and `A` after it. You see the text on one line only, ' +
            'until [ESC] writes it on all of them. `c` changes the block and `d` deletes it. `$` ' +
            'stretches it to the end of every line, however long each one is.',
        ),
      ],
      statements: [{ key: 'V', hand: 'left', finger: 'index', place: 'row below home' }],
      exercises: [
        {
          id: 'vim-block-insert',
          kind: 'vim',
          ask: 'Comment out the five lines of the body',
          start: lines(
            'function track(event: string) {',
            '  const time = Date.now();',
            '  const page = location.pathname;',
            '  queue.push({ event, time, page });',
            '  if (queue.length > 20) flush();',
            '  schedule(flush);',
            '}',
          ),
          expected: lines(
            'function track(event: string) {',
            '  // const time = Date.now();',
            '  // const page = location.pathname;',
            '  // queue.push({ event, time, page });',
            '  // if (queue.length > 20) flush();',
            '  // schedule(flush);',
            '}',
          ),
          fileType: 'typescript',
          hint: 'Stand on the c of the first const. Ctrl+V, 4j, then I, the slashes, a space and Esc.',
          solution: ['j^', '<C-v>4j', 'I// <Esc>'],
        },
        {
          id: 'vim-block-change',
          kind: 'vim',
          ask: 'oldClient becomes client on all six lines',
          start: lines(
            'oldClient.connect();',
            'oldClient.login(user);',
            "oldClient.subscribe('orders');",
            "oldClient.subscribe('payments');",
            'oldClient.flush();',
            'oldClient.disconnect();',
          ),
          expected: lines(
            'client.connect();',
            'client.login(user);',
            "client.subscribe('orders');",
            "client.subscribe('payments');",
            'client.flush();',
            'client.disconnect();',
          ),
          fileType: 'typescript',
          hint: 'Ctrl+V, 5j and e mark the name on every line. c, the new name, Esc.',
          solution: ['<C-v>5j', 'e', 'cclient<Esc>'],
        },
        {
          id: 'vim-block-append',
          kind: 'vim',
          ask: 'Make a list of strings: a quote in front, a quote and a comma behind',
          start: lines(
            'const fingers = [',
            '  thumb',
            '  index',
            '  middle',
            '  ring',
            '  little',
            '];',
          ),
          expected: lines(
            'const fingers = [',
            "  'thumb',",
            "  'index',",
            "  'middle',",
            "  'ring',",
            "  'little',",
            '];',
          ),
          fileType: 'typescript',
          hint: 'One block for the first column with I. Then the same lines again, with $ and A.',
          solution: ['j^', '<C-v>4j', "I'<Esc>", '<C-v>4j$', "A',<Esc>"],
        },
        {
          id: 'vim-block-delete',
          kind: 'vim',
          ask: 'Remove the line numbers that were copied along',
          start: lines(
            '01 | .button {',
            '02 |   padding: 8px 16px;',
            '03 |   border: 0;',
            '04 |   border-radius: 6px;',
            '05 |   font: inherit;',
            '06 | }',
            '07 | ',
            '08 | .button:hover {',
            '09 |   background: #eee;',
            '10 | }',
          ),
          expected: lines(
            '.button {',
            '  padding: 8px 16px;',
            '  border: 0;',
            '  border-radius: 6px;',
            '  font: inherit;',
            '}',
            '',
            '.button:hover {',
            '  background: #eee;',
            '}',
          ),
          fileType: 'css',
          hint: 'Ctrl+V in the first column, G for the last line, 4l for the width. Then d.',
          solution: ['<C-v>G', '4l', 'd'],
        },
      ],
    },
  ],
});
