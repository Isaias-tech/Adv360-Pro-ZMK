import { forComputer } from '../../computer/computer.ts';
import type { Computer } from '../../computer/computer.ts';
import type { Lesson } from '../types.ts';
import { pasteAdvice, practiceFolder, startVim } from './practice-folder.ts';
import { lines, paragraph } from './text.ts';

export const vimFiles = (computer: Computer): Lesson => ({
  id: 'vim-files',
  track: 'vim',
  title: 'Vim 7: Many files',
  needs: 'vim-registers',
  outcome: 'You open, find and change the files of a whole project without leaving Vim.',
  keyTable: [
    { keys: ':e file', meaning: 'open a file, or make a new one' },
    { keys: ':ls :b cart', meaning: 'list the open files, go to the one with cart in its name' },
    { keys: '<C-6> :b#', meaning: 'the file you were in before, in two ways' },
    { keys: ':find file', meaning: 'open a file from any folder in path' },
    { keys: ':sp :vs', meaning: 'split the window: one above the other, side by side' },
    { keys: '<C-w>h j k l', meaning: 'go to the window in that direction' },
    { keys: '<C-w>= <C-w>o', meaning: 'all windows the same size, only this one' },
    { keys: ':tabe file', meaning: 'open a file in a new tab page' },
    { keys: 'gt gT', meaning: 'next tab page, the one before' },
    { keys: ':Ex', meaning: 'the file browser' },
    { keys: ':wa :qa', meaning: 'save all, quit all' },
    { keys: ':argdo', meaning: 'run a command in every file Vim was started with' },
  ],
  parts: [
    {
      heading: 'Files stay open behind the screen',
      text: [
        paragraph(
          'An open file is called a buffer. `:e name` opens another one in the same place, and the ' +
            'first stays in memory. `:ls` lists them and `:b` goes to one: a piece of its name is ' +
            'enough. Ctrl with 6 switches between the last two, which is what you need most.',
        ),
        paragraph(
          'Registers belong to Vim and not to a file. So what you yank in one file you can put in ' +
            'another.',
        ),
        paragraph(
          'This page shows one text at a time. The tasks of this chapter are mostly in the real Vim, ' +
            'each in a temporary folder with a command at the end that shows the result.',
        ),
      ],
      exercises: [
        {
          id: 'vim-buffers',
          kind: 'self-check',
          ask: 'Copy a function from one file to another',
          place: 'Vim in Git Bash',
          steps: [
            { text: `Paste this in Git Bash. ${pasteAdvice[computer]}` },
            {
              command: practiceFolder('buffers', {
                'old.ts': [
                  'export function pad(text: string): string {',
                  "  return text.padStart(8, ' ');",
                  '}',
                  '',
                  'export function round(amount: number): number {',
                  '  return Math.round(amount * 100) / 100;',
                  '}',
                  '',
                  'export function noop() {}',
                ],
                'price.ts': ['export const TAX_RATE = 0.19;', ''],
              }),
            },
            { command: startVim('old.ts') },
            { text: 'Go into the function round with 6G and yank it with yap.' },
            {
              text:
                'Type :e pri, press Tab to complete the name, and Enter. Press G and p. Save with ' +
                ':w.',
            },
            { text: 'Type :ls and Enter: two files are open, and % marks this one. Enter goes on.' },
            {
              text:
                'Press Ctrl+6, twice. If it does nothing, type :b# and Enter instead. Then try :b old ' +
                'and Enter.',
            },
            { text: 'Quit everything with :qa and Enter. Then look:' },
            { command: 'grep -n round price.ts' },
            { text: 'It finds the function in price.ts, in lines 3 and 4.' },
          ],
        },
      ],
    },
    {
      heading: 'Finding a file',
      text: [
        paragraph(
          '`:find` opens a file by its name, wherever it is. It looks in the folders of the option ' +
            '`path`. Add `**`, which means every folder below this one, and Tab completes the names. ' +
            '`*` stands for any text: `:find *mail*` and Tab.',
        ),
      ],
      exercises: [
        {
          id: 'vim-find-file',
          kind: 'self-check',
          ask: 'Open two files without knowing their folder',
          place: 'Vim in Git Bash',
          steps: [
            { text: 'Paste this in Git Bash.' },
            {
              command: practiceFolder('find', {
                'src/shop/orders/receipt.ts': ["export const title = 'Reciept';"],
                'src/shop/orders/order.ts': ["export const states = ['open', 'paid'];"],
                'src/messages/templates/welcome-mail.ts': ["export const subject = 'Welcom';"],
                'src/main.ts': ["import './shop/orders/order.ts';"],
              }),
            },
            { command: startVim('src/main.ts') },
            { text: 'Type :set path+=** and Enter.' },
            { text: 'Type :find rec, press Tab, then Enter. Correct the word to Receipt.' },
            { text: 'Type :find *mail*, press Tab, then Enter. Correct the word to Welcome.' },
            { text: 'Save both with :wa, quit with :qa. Then look:' },
            { command: "grep -rhE 'Receipt|Welcome' src" },
            { text: 'It prints two lines, one for each file.' },
          ],
        },
      ],
    },
    {
      heading: 'Windows and tab pages',
      text: [
        paragraph(
          '`:vs name` splits the screen and shows a second file beside the first, `:sp name` one above ' +
            'the other. Ctrl with w is the key for windows: then `h` `j` `k` `l` go to the neighbour, ' +
            '`=` makes all the same size and `o` keeps only this one. `:q` closes a window.',
        ),
        paragraph(
          'W is under your left ring finger, so hold the right [RCTRL] for it. Let both go, then press ' +
            'the letter. ' +
            forComputer(computer, {
              windows: 'Do this only in the real Vim: in Chrome, Ctrl+W closes the tab.',
              mac: 'Do this in the real Vim: the editor in this page has one window only.',
            }),
        ),
        paragraph(
          'A tab page is a whole arrangement of windows, not a file. `:tabe name` opens one, `gt` and ' +
            '`gT` change between them. Use it for a second job beside the first.',
        ),
      ],
      statements: [{ key: 'W', hand: 'left', finger: 'ring', place: 'row above home' }],
      exercises: [
        {
          id: 'vim-windows',
          kind: 'self-check',
          ask: 'Change a function and its test side by side',
          place: 'Vim in Git Bash',
          steps: [
            { text: 'Paste this in Git Bash.' },
            {
              command: practiceFolder('windows', {
                'cart.ts': [
                  'export function addItem(cart: Cart, item: Item): Cart {',
                  '  return { ...cart, items: [...cart.items, item] };',
                  '}',
                ],
                'cart.test.ts': [
                  "import { addItem } from './cart.ts';",
                  '',
                  "test('adds an item', () => {",
                  '  expect(addItem(empty, pen).items).toEqual([pen]);',
                  '});',
                ],
                'notes.md': ['# Notes'],
              }),
            },
            { command: startVim('cart.ts') },
            { text: 'Type :vs cart.test.ts and Enter. Press Ctrl+W, then l, then Ctrl+W and h.' },
            { text: 'In the left window, type :%s/addItem/add/g and Enter.' },
            { text: 'Ctrl+W and l. Press the colon and the arrow up: your command is back. Press Enter.' },
            {
              text:
                'Type :tabe notes.md and Enter. Press o, write a line, press Esc. Look around with ' +
                'gT and gt.',
            },
            { text: 'Save everything and quit with :wqa and Enter. Then look:' },
            { command: "grep -cw add cart.ts cart.test.ts; grep -c addItem cart.ts cart.test.ts; wc -l < notes.md" },
            { text: 'It prints 1 and 2 for add, 0 and 0 for addItem, and 2 lines of notes.' },
          ],
        },
      ],
    },
    {
      heading: 'The file browser',
      text: [
        paragraph(
          '`:Ex` shows the folder of the current file. You move in it as in any text, and search works ' +
            'too. [ENTER] opens, `-` goes up a folder, `%` makes a new file, `d` a new folder, `R` renames ' +
            'and `D` deletes.',
        ),
        paragraph(
          '`:r !command` reads what a command prints into your text. `:r !ls` gives you the names of ' +
            'the files as lines, and everything you learnt so far turns them into code.',
        ),
      ],
      exercises: [
        {
          id: 'vim-file-list',
          kind: 'vim',
          ask: "Make each line: export * from './cart.ts';",
          note: 'This is what :r !ls gave you.',
          start: lines(
            'cart.ts',
            'customer.ts',
            'invoice.ts',
            'mail.ts',
            'order.ts',
            'payment.ts',
            'receipt.ts',
            'shipping.ts',
            'stock.ts',
          ),
          expected: lines(
            "export * from './cart.ts';",
            "export * from './customer.ts';",
            "export * from './invoice.ts';",
            "export * from './mail.ts';",
            "export * from './order.ts';",
            "export * from './payment.ts';",
            "export * from './receipt.ts';",
            "export * from './shipping.ts';",
            "export * from './stock.ts';",
          ),
          fileType: 'typescript',
          hint:
            'One way is to replace the group \\(.*\\) in the whole file, with \\/ for the ' +
            'slash. A block with I and A works too.',
          solution: [":%s/\\(.*\\)/export * from '.\\/\\1';/<CR>"],
        },
        {
          id: 'vim-browser',
          kind: 'self-check',
          ask: 'Make, rename and delete a file in the browser',
          place: 'Vim in Git Bash',
          steps: [
            { text: 'Paste this in Git Bash.' },
            {
              command: practiceFolder('browser', {
                'src/cart.ts': ['export const cart = [];'],
                'src/odler.ts': ['export const order = {};'],
                'src/unused.ts': ['export const nothing = null;'],
              }),
            },
            { command: startVim('src/cart.ts') },
            { text: 'Type :Ex and Enter. Go to unused.ts, press D, and confirm with y and Enter.' },
            { text: 'Go to odler.ts, press R, correct the name to order.ts and press Enter.' },
            { text: 'Press %, type index.ts and Enter. You are in the new file.' },
            {
              text:
                'Type :r !ls src and Enter. Delete the empty first line with ggdd. Make exports of the ' +
                'two names as before. Save and quit with :wqa.',
            },
            { command: 'ls src; cat src/index.ts' },
            { text: 'There are cart.ts, index.ts and order.ts, and the index exports the two others.' },
          ],
        },
      ],
    },
    {
      heading: 'The same change in many files',
      text: [
        paragraph(
          'Start Vim with several files, as in `vim src/*.ts`, and they form the argument list. `:argdo` ' +
            'runs a command in each of them, and `| update` behind it saves the file if it changed. Add ' +
            '`e` to the flags of `:s`, so that a file without a match does not stop it.',
        ),
        paragraph(
          'Paths are full of slashes. `:s` takes any sign you put after it instead: ' +
            '`:%s#/old/#/new/#g`. Try a command on one file first, then give it to all.',
        ),
      ],
      exercises: [
        {
          id: 'vim-try-one-file',
          kind: 'vim',
          ask: 'Try it on one file: getUser becomes fetchUser',
          note: 'getUserName and forgetUser are other functions and stay.',
          start: lines(
            "import { forgetUser, getUser, getUserName } from './users.ts';",
            '',
            'export async function showProfile(id: string) {',
            '  const user = await getUser(id);',
            "  title.textContent = getUserName(user) || 'No name';",
            '  const boss = user.bossId && (await getUser(user.bossId));',
            "  subtitle.textContent = boss ? getUserName(boss) : '';",
            '}',
            '',
            'export async function leave(id: string) {',
            '  const user = await getUser(id);',
            '  await forgetUser(user);',
            '}',
          ),
          expected: lines(
            "import { forgetUser, fetchUser, getUserName } from './users.ts';",
            '',
            'export async function showProfile(id: string) {',
            '  const user = await fetchUser(id);',
            "  title.textContent = getUserName(user) || 'No name';",
            '  const boss = user.bossId && (await fetchUser(user.bossId));',
            "  subtitle.textContent = boss ? getUserName(boss) : '';",
            '}',
            '',
            'export async function leave(id: string) {',
            '  const user = await fetchUser(id);',
            '  await forgetUser(user);',
            '}',
          ),
          fileType: 'typescript',
          hint: 'Chapter 5: \\< and \\> keep the longer names out.',
          solution: [':%s/\\<getUser\\>/fetchUser/g<CR>'],
        },
        {
          id: 'vim-argdo',
          kind: 'self-check',
          ask: 'Now in four files at once, and a path as well',
          place: 'Vim in Git Bash',
          steps: [
            { text: 'Paste this in Git Bash.' },
            {
              command: practiceFolder('argdo', {
                'src/users.ts': [
                  "import { db } from '/lib/old/db.ts';",
                  'export const getUser = (id: string) => db.users.find(id);',
                  'export const getUserName = (user: User) => user.name;',
                ],
                'src/profile.ts': [
                  "import { getUser, getUserName } from './users.ts';",
                  'export const load = async (id: string) => getUserName(await getUser(id));',
                ],
                'src/orders.ts': [
                  "import { db } from '/lib/old/db.ts';",
                  "import { getUser } from './users.ts';",
                  'export const owner = (order: Order) => getUser(order.userId);',
                ],
                'src/math.ts': ['export const double = (n: number) => n * 2;'],
              }),
            },
            { command: startVim('src/*.ts') },
            { text: 'Type :args and Enter: Vim lists the four files.' },
            { text: 'Type :argdo %s/\\<getUser\\>/fetchUser/ge | update and Enter.' },
            { text: 'Type :argdo %s#/old/#/new/#ge | update and Enter.' },
            { text: 'Quit with :qa and Enter. Then count:' },
            { command: "grep -rhow fetchUser src | wc -l; grep -rho getUserName src | wc -l; grep -rho '/new/' src | wc -l" },
            { text: 'It prints 5, 3 and 2.' },
          ],
        },
      ],
    },
  ],
});
