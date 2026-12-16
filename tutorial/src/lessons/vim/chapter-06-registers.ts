import { SYSTEM_NAMES, forComputer } from '../../computer/computer.ts';
import type { Computer } from '../../computer/computer.ts';
import type { Lesson } from '../types.ts';
import { pasteAdvice, practiceFolder, startVim } from './practice-folder.ts';
import { lines, paragraph } from './text.ts';

export const vimRegisters = (computer: Computer): Lesson => ({
  id: 'vim-registers',
  track: 'vim',
  title: 'Vim 6: Registers, marks and macros',
  needs: 'vim-search',
  outcome: 'You keep several texts at hand, and let Vim repeat a whole piece of work.',
  keyTable: [
    { keys: '"ayy "ap', meaning: 'yank into register a, put from register a' },
    { keys: '"Ayy', meaning: 'a capital adds to register a' },
    { keys: '"0p', meaning: 'put the last yank, whatever you deleted since' },
    { keys: '"_dd', meaning: 'delete without keeping it' },
    { keys: '"+y "+p', meaning: `copy to and paste from the ${SYSTEM_NAMES[computer]} clipboard` },
    { keys: '<C-r>a', meaning: 'while inserting: type what is in register a' },
    { keys: ':reg<CR>', meaning: 'show the registers' },
    { keys: 'ma', meaning: 'set mark a here' },
    { keys: "'a `a", meaning: 'to the line of mark a, to its exact character' },
    { keys: '`.', meaning: 'to the last change' },
    { keys: '<C-a> <C-x>', meaning: 'add to, take from the next number on the line' },
    { keys: 'qa q', meaning: 'record the keys into register a, stop' },
    { keys: '@a 7@a @@', meaning: 'play them, play them 7 times, the last one again' },
  ],
  parts: [
    {
      heading: 'More than one clipboard',
      text: [
        paragraph(
          'Every `d`, `c` and `y` puts its text in a register, and `p` takes it from there. That is why ' +
            'a yank seems lost after you delete something. It is not: register 0 always holds the ' +
            'last yank. `"0p` puts it.',
        ),
        paragraph(
          'A double quote and a letter in front of a command names a register: `"ayy` yanks the line ' +
            'into a, `"ap` puts it. A capital letter adds to what is there. So you can collect lines ' +
            'all over a file and put them down together. The double quote is [SQT] beside the colon ' +
            'key, with the left Shift.',
        ),
        paragraph(
          'While inserting, Ctrl with r and then the name of a register types its text. `ciw` and ' +
            '`<C-r>0` replace a word with the last yank. You can also select the word with `viw` and put ' +
            'over it with `"0p`. In Vim the dot repeats the first way, but the editor in this page ' +
            'gets that wrong.',
        ),
      ],
      statements: [{ key: 'SQT', hand: 'right', finger: 'pinky', place: 'home row' }],
      exercises: [
        {
          id: 'vim-register-collect',
          kind: 'vim',
          ask: 'Gather the three TODO lines under "Open", in the same order',
          note: 'Move them. They should be gone from where they are.',
          start: lines(
            '# Monday',
            'Swapped Space and Backspace.',
            'TODO: try the new keymap for a week',
            'Built both halves.',
            '',
            '# Tuesday',
            'TODO: order a wrist rest',
            'Went through the thumb lesson.',
            '',
            '# Wednesday',
            'Learnt to move in Vim.',
            'Wrote the script for the backup.',
            'TODO: clean the keys',
            '',
            '# Open',
          ),
          expected: lines(
            '# Monday',
            'Swapped Space and Backspace.',
            'Built both halves.',
            '',
            '# Tuesday',
            'Went through the thumb lesson.',
            '',
            '# Wednesday',
            'Learnt to move in Vim.',
            'Wrote the script for the backup.',
            '',
            '# Open',
            'TODO: try the new keymap for a week',
            'TODO: order a wrist rest',
            'TODO: clean the keys',
          ),
          fileType: 'markdown',
          hint: '"add for the first line, "Add for the two others. A search finds them.',
          solution: ['/TODO<CR>', '"add', 'n', '"Add', 'n', '"Add', 'G', '"ap'],
        },
        {
          id: 'vim-register-yank',
          kind: 'vim',
          ask: 'All four placeholders get the address from line 1',
          start: lines(
            "const base = 'https://shop.example.com/api/v2/customers';",
            '',
            'export const addresses = {',
            "  list: 'PLACEHOLDER',",
            "  find: 'PLACEHOLDER',",
            "  create: 'PLACEHOLDER',",
            "  remove: 'PLACEHOLDER',",
            '};',
          ),
          expected: lines(
            "const base = 'https://shop.example.com/api/v2/customers';",
            '',
            'export const addresses = {',
            "  list: 'https://shop.example.com/api/v2/customers',",
            "  find: 'https://shop.example.com/api/v2/customers',",
            "  create: 'https://shop.example.com/api/v2/customers',",
            "  remove: 'https://shop.example.com/api/v2/customers',",
            '};',
          ),
          fileType: 'typescript',
          hint:
            "yi' takes the address. Search for PLACE, then viw and \"0p put it over the word. " +
            "n goes to the next.",
          solution: ['f/', "yi'", '/PLACE<CR>', 'viw"0p', 'n', 'viw"0p', 'n', 'viw"0p', 'n', 'viw"0p'],
        },
      ],
    },
    {
      heading: `The ${SYSTEM_NAMES[computer]} clipboard`,
      text: [
        paragraph(
          `The register \`+\` is the ${SYSTEM_NAMES[computer]} clipboard. ` +
            '`"+yy` copies a line for the browser, and `"+p` ' +
            'pastes what you copied there. The other registers stay inside Vim, so what you copied ' +
            'elsewhere survives your deletes.',
        ),
        paragraph(
          'Try this in the real Vim. In this page `"+p` reads the clipboard through Chrome, which may ' +
            'ask you for permission first.',
        ),
      ],
      exercises: [
        {
          id: 'vim-clipboard',
          kind: 'self-check',
          ask: 'Copy a line out of Vim and bring another one in',
          note: 'This replaces what is on your clipboard now.',
          place: 'Vim in Git Bash',
          steps: [
            { text: `Paste this in Git Bash. ${pasteAdvice[computer]}` },
            {
              command: practiceFolder('clipboard', {
                'links.txt': ['https://vimhelp.org/change.txt.html', 'https://vimhelp.org/motion.txt.html'],
              }),
            },
            { command: startVim('links.txt') },
            ...forComputer(computer, {
              windows: [
                { text: 'Press "+yy. Paste in another program, such as Notepad: the first line is there.' },
                { text: 'Copy any text there with Ctrl+C. Back in Vim, press G and then "+p.' },
              ],
              mac: [
                { text: 'Press "+yy. Paste in another program, such as TextEdit: the first line is there.' },
                { text: 'Copy any text there. Back in Vim, press G and then "+p.' },
              ],
            }),
            { text: 'Type :reg and Enter. Vim lists every register with its text. Enter closes the list.' },
            { text: 'Leave with :q! and Enter.' },
          ],
        },
      ],
    },
    {
      heading: 'Marks',
      text: [
        [
          { code: 'ma' },
          ' sets mark a where you stand. ',
          { code: "'a" },
          ' goes back to its line and ',
          { code: '`a' },
          ' to the exact character. The backtick is on the lowest row of this keyboard, under your ' +
            'left little finger. Any letter will do.',
        ],
        [
          'Marks are motions too. Set one, read on, and when you are at the other end, ',
          { code: "d'a" },
          ' deletes every line in between. Vim sets some by itself: ',
          { code: '`.' },
          ' is your last change and ',
          { code: '``' },
          ' the place before the last long jump.',
        ],
      ],
      statements: [{ key: 'GRAVE', hand: 'left', finger: 'pinky', place: 'lowest row' }],
      exercises: [
        {
          id: 'vim-mark-delete',
          kind: 'vim',
          ask: 'Delete from the line "old checkout" to the line "end of old checkout"',
          note: 'Both lines go too.',
          start: lines(
            "import { pay } from './pay';",
            '',
            '// old checkout',
            'export function checkout(cart: Cart) {',
            '  const sum = total(cart.items);',
            '',
            '  if (sum === 0) {',
            '    return null;',
            '  }',
            '',
            '  return payOld(sum);',
            '}',
            '',
            'function payOld(sum: number) {',
            '  return { sum, state: "paid" };',
            '}',
            '// end of old checkout',
            '',
            'export function start(cart: Cart) {',
            '  return pay(total(cart.items));',
            '}',
          ),
          expected: lines(
            "import { pay } from './pay';",
            '',
            '',
            'export function start(cart: Cart) {',
            '  return pay(total(cart.items));',
            '}',
          ),
          fileType: 'typescript',
          hint: "Search for old, set a mark with ma, press n to get to the end. Then d'a.",
          solution: ['/old checkout<CR>', 'ma', 'n', "d'a"],
        },
      ],
    },
    {
      heading: 'Counting',
      text: [
        paragraph(
          'Ctrl with a adds one to the number under the cursor, or to the next one on the line. Ctrl ' +
            'with x takes one away. With a count it is that much at once: 10 and Ctrl+A adds ten. ' +
            'Both letters are on the left, so hold the right [RCTRL]. A minus directly in front is taken ' +
            'as its sign: `col-5` becomes `col-4`.',
        ),
      ],
      exercises: [
        {
          id: 'vim-numbers',
          kind: 'vim',
          ask: 'Raise all the z-index values by 100, and lower the timeout by 250',
          start: lines(
            ':root {',
            '  --z-header: 10;',
            '  --z-menu: 25;',
            '  --z-dialog: 40;',
            '  --z-toast: 55;',
            '  --timeout: 1200ms;',
            '}',
          ),
          expected: lines(
            ':root {',
            '  --z-header: 110;',
            '  --z-menu: 125;',
            '  --z-dialog: 140;',
            '  --z-toast: 155;',
            '  --timeout: 950ms;',
            '}',
          ),
          fileType: 'css',
          hint: '100 and Ctrl+A once, then j, 0 and the dot. 250 and Ctrl+X for the last one.',
          solution: ['j', '100<C-a>', 'j0.', 'j0.', 'j0.', 'j0250<C-x>'],
        },
      ],
    },
    {
      heading: 'Macros',
      text: [
        paragraph(
          'The dot repeats one change. A macro repeats everything: `qa` starts recording into ' +
            'register a, `q` stops, `@a` plays it and `7@a` plays it seven times.',
        ),
        paragraph(
          'Three habits make a macro work on every line. Start it with `0` or `^`, so that the column ' +
            'does not matter. Move with `f`, `w` and `$`, not by counting letters. End it with `j`, so ' +
            'that the next round starts on the next line. If it goes wrong, `u` and record again.',
        ),
      ],
      statements: [{ key: 'Q', hand: 'left', finger: 'pinky', place: 'row above home' }],
      exercises: [
        {
          id: 'vim-macro-list',
          kind: 'vim',
          ask: 'Turn the list into objects',
          note:
            "Each line becomes { code: 'AR', name: 'Argentina' }, with two spaces in front and " +
            "a comma behind.",
          start: lines(
            'AR Argentina',
            'BO Bolivia',
            'CL Chile',
            'CO Colombia',
            'CR Costa Rica',
            'EC Ecuador',
            'GT Guatemala',
            'MX Mexico',
            'PE Peru',
            'UY Uruguay',
          ),
          expected: lines(
            "  { code: 'AR', name: 'Argentina' },",
            "  { code: 'BO', name: 'Bolivia' },",
            "  { code: 'CL', name: 'Chile' },",
            "  { code: 'CO', name: 'Colombia' },",
            "  { code: 'CR', name: 'Costa Rica' },",
            "  { code: 'EC', name: 'Ecuador' },",
            "  { code: 'GT', name: 'Guatemala' },",
            "  { code: 'MX', name: 'Mexico' },",
            "  { code: 'PE', name: 'Peru' },",
            "  { code: 'UY', name: 'Uruguay' },",
          ),
          fileType: 'typescript',
          hint: 'Record with qa: change the first line completely, then j and q. Play it 9 times.',
          solution: [
            'qa',
            "0i  { code: '<Esc>",
            'f ',
            "cl', name: '<Esc>",
            "A' },<Esc>",
            'j',
            'q',
            '9@a',
          ],
        },
        {
          id: 'vim-macro-count',
          kind: 'vim',
          ask: 'Continue to .col12, each one 1 wider than the last',
          start: lines('.col1 { grid-column: span 1; }'),
          expected: lines(
            ...Array.from({ length: 12 }, (_, index) => {
              const width = index + 1;
              return `.col${width} { grid-column: span ${width}; }`;
            }),
          ),
          fileType: 'css',
          hint: 'In the macro: yyp, then Ctrl+A on both numbers of the new line. Play it 10 times.',
          solution: ['qa', 'yyp', '<C-a>', 'W', '<C-a>', 'q', '10@a'],
        },
        {
          id: 'vim-macro-global',
          kind: 'vim',
          ask: 'Make every getter a property: getName() becomes name',
          start: lines(
            'function describe(order: Order): string {',
            '  const name = order.getName();',
            '  const price = order.getPrice();',
            "  if (order.getState() === 'open') {",
            '    remind(order.getCustomer());',
            '  }',
            '  return `${name}: ${price}`;',
            '}',
            '',
            'function isLate(order: Order): boolean {',
            '  const limit = order.getLimit();',
            '  return limit < Date.now();',
            '}',
          ),
          expected: lines(
            'function describe(order: Order): string {',
            '  const name = order.name;',
            '  const price = order.price;',
            "  if (order.state === 'open') {",
            '    remind(order.customer);',
            '  }',
            '  return `${name}: ${price}`;',
            '}',
            '',
            'function isLate(order: Order): boolean {',
            '  const limit = order.limit;',
            '  return limit < Date.now();',
            '}',
          ),
          fileType: 'typescript',
          hint:
            'Begin the macro with a search for get. d3l and ~ make the name, f( and d2l remove ' +
            'the brackets.',
          solution: ['qa', '/\\.get<CR>l', 'd3l', '~', 'f(', 'd2l', 'q', '4@a'],
        },
      ],
    },
  ],
});
