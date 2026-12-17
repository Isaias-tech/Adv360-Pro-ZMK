import { forComputer } from '../../computer/computer.ts';
import type { Computer } from '../../computer/computer.ts';
import type { Lesson } from '../types.ts';
import { pasteAdvice, practiceFolder, startVim } from './practice-folder.ts';
import { lines, paragraph } from './text.ts';

export const vimStart = (computer: Computer): Lesson => ({
  id: 'vim-start',
  track: 'vim',
  title: 'Vim 1: Modes, and getting out',
  needs: 'shortcuts',
  outcome: 'You can change a file in Vim, save it, and leave whatever happens.',
  keyTable: [
    { keys: 'i', meaning: 'insert before the cursor' },
    { keys: 'a', meaning: 'insert after the cursor' },
    { keys: '<Esc>', meaning: 'back to Normal mode' },
    { keys: 'x', meaning: 'delete the character under the cursor' },
    { keys: 'u', meaning: 'undo' },
    { keys: '<C-r>', meaning: 'redo' },
    { keys: ':w<CR>', meaning: 'save' },
    { keys: ':q<CR>', meaning: 'quit, if nothing is unsaved' },
    { keys: ':wq<CR>', meaning: 'save and quit' },
    { keys: ':q!<CR>', meaning: 'quit and throw away the changes' },
  ],
  parts: [
    {
      heading: 'Keys are commands',
      text: [
        paragraph(
          'You spend more time changing code than typing new code. So Vim opens in Normal mode, ' +
            'where every letter is a command and nothing you press is typed. To type, you enter ' +
            'Insert mode, and you leave it as soon as you are done.',
        ),
        paragraph(
          '`i` enters Insert mode before the cursor. [ESC] goes back to Normal mode: it is in ' +
            'the number row, left of 1, under your left little finger. The word under the text ' +
            'always says which mode you are in.',
        ),
        paragraph(
          'Capitals are commands of their own: `i` and `I` are not the same. If the keys do strange ' +
            'things, look first whether [CAPS] is on. The whole course needs the US layout.',
        ),
        paragraph(
          'The list of keys is written as Vim writes it: `<Esc>`, `<CR>` for Enter, and `<C-r>` for ' +
            'Ctrl with r.',
        ),
        paragraph(
          'If you are stuck, [F1] shows a hint, and pressed again, the keys. It is on the Fn layer: ' +
            'hold the right Fn, at the outer end of the lowest row, and press [ESC], left of 1.',
        ),
      ],
      statements: [
        { key: 'ESC', hand: 'left', finger: 'pinky', place: 'number row' },
        { key: 'N1', hand: 'left', finger: 'pinky', place: 'number row' },
      ],
      exercises: [
        {
          id: 'vim-first-insert',
          kind: 'vim',
          ask: 'Give the constant its name',
          note: 'The cursor is already in the right place. Make it say name.',
          start: "const  = 'Ada';",
          cursor: { line: 1, column: 7 },
          expected: "const name = 'Ada';",
          fileType: 'typescript',
          hint: 'Press i, type the word, then press Esc.',
          solution: ['iname<Esc>'],
        },
        {
          id: 'vim-insert-twice',
          kind: 'vim',
          ask: 'Add the missing name in lines 1 and 2',
          note: 'In this chapter you move with the arrows, in Normal mode.',
          start: lines('function greet() {', "  return 'Hello, ' + ;", '}'),
          cursor: { line: 1, column: 16 },
          expected: lines('function greet(name) {', "  return 'Hello, ' + name;", '}'),
          fileType: 'typescript',
          hint: 'i, the word, Esc. Then the arrows to the semicolon, and the same again.',
          solution: ['iname<Esc>', '<Down><Right><Right><Right>', 'iname<Esc>'],
        },
      ],
    },
    {
      heading: 'On a character, not between two',
      text: [
        paragraph(
          'In Normal mode the cursor is a block that stands on a character. `i` types before that ' +
            'character and `a`, append, types after it. `x` deletes it.',
        ),
      ],
      exercises: [
        {
          id: 'vim-append',
          kind: 'vim',
          ask: 'Make file and image plural',
          note: 'The cursor is on the last letter of file.',
          start: 'Two file and one folder with nine image inside.',
          cursor: { line: 1, column: 8 },
          expected: 'Two files and one folder with nine images inside.',
          hint: 'With the cursor on the last letter of the word: a, s, Esc.',
          solution: ['as<Esc>', '<Right>'.repeat(31), 'as<Esc>'],
        },
        {
          id: 'vim-delete-letters',
          kind: 'vim',
          ask: 'Delete the four extra letters',
          start: lines('connst total = prrice * amount;', 'returrn totaal;'),
          cursor: { line: 1, column: 3 },
          expected: lines('const total = price * amount;', 'return total;'),
          fileType: 'typescript',
          hint: 'Put the cursor on one of the doubled letters and press x. You never need Insert mode.',
          solution: [
            'x',
            '<Right>'.repeat(13),
            'x',
            '<Down>' + '<Left>'.repeat(3),
            'x',
            '<Left>'.repeat(7),
            'x',
          ],
        },
      ],
    },
    {
      heading: 'Saving and leaving',
      text: [
        paragraph(
          'A colon in Normal mode opens a line at the bottom, where you type longer commands and ' +
            'end them with [ENTER]. The colon is [SEMI] under your right little finger, with the ' +
            'left Shift.',
        ),
        paragraph(
          '`:w` writes the file. `:q` quits. `:wq` does both. With unsaved changes `:q` refuses, so ' +
            'that you lose nothing by accident. `:q!` means: quit anyway, forget the changes.',
        ),
      ],
      statements: [
        { key: 'SEMI', hand: 'right', finger: 'pinky', place: 'home row' },
        { key: 'ENTER', hand: 'right', finger: 'thumb', place: 'far large key' },
      ],
      exercises: [
        {
          id: 'vim-save',
          kind: 'vim',
          ask: 'Change the port to 3000, then save',
          start: lines('host: localhost', 'port: 300', 'open: true'),
          cursor: { line: 2, column: 9 },
          expected: lines('host: localhost', 'port: 3000', 'open: true'),
          fileType: 'yaml',
          finish: 'write',
          hint: 'Append the zero, press Esc, then :w and Enter.',
          solution: ['a0<Esc>', ':w<CR>'],
        },
        {
          id: 'vim-save-quit',
          kind: 'vim',
          ask: 'Remove the word draft, then save and quit',
          start: lines('# Release notes draft', '', 'The thumb keys were swapped.'),
          cursor: { line: 1, column: 16 },
          expected: lines('# Release notes', '', 'The thumb keys were swapped.'),
          fileType: 'markdown',
          finish: 'quit',
          hint: 'x six times, for the space and the word. Then :wq and Enter.',
          solution: ['xxxxxx', ':wq<CR>'],
        },
        {
          id: 'vim-quit-without-saving',
          kind: 'vim',
          ask: 'Spoil this file, then leave without saving',
          note: 'Delete a few letters first. The saved file must stay as it is.',
          start: lines('DATABASE_URL=postgres://localhost/shop', 'CACHE_MINUTES=15'),
          expected: lines('DATABASE_URL=postgres://localhost/shop', 'CACHE_MINUTES=15'),
          fileType: 'sh',
          finish: 'quit',
          hint: 'x a few times. :q would refuse now, so use :q! and Enter.',
          solution: ['xxxx', ':q!<CR>'],
        },
      ],
    },
    {
      heading: 'Undo',
      text: [
        paragraph(
          '`u` undoes the last change, and pressed again, the one before it. [LCTRL] with r does it ' +
            'over again. Everything you type between `i` and [ESC] is one change, which is one more ' +
            'reason to leave Insert mode often.',
        ),
      ],
      exercises: [
        {
          id: 'vim-undo',
          kind: 'vim',
          ask: 'Delete too much, undo what was too much, save',
          note: 'Press x four times, look at the damage, then undo step by step.',
          start: 'debug = true;;;',
          cursor: { line: 1, column: 13 },
          expected: 'debug = true;',
          fileType: 'toml',
          finish: 'write',
          hint: 'After x four times, u brings back one character at a time. Then :w and Enter.',
          solution: ['xxxx', 'u', 'u', ':w<CR>'],
        },
      ],
    },
    {
      heading: 'When you are lost',
      text: [
        paragraph(
          'Press [ESC] twice. It ends every mode and every half-typed command, and in Normal mode it ' +
            'does no harm. Then press `u` to take back what went wrong, or `:q!` to leave.',
        ),
        paragraph(
          'The editor in this page is close to Vim, but it is not Vim. ' +
            forComputer(computer, {
              windows: 'The real one came with Git. ',
              mac: 'The real one comes with macOS. ',
            }) +
            'Here and in some later chapters you try things there, in a temporary folder and with ' +
            'settings of their own, so none of your own files are touched.',
        ),
      ],
      exercises: [
        {
          id: 'vim-real-first',
          kind: 'self-check',
          ask: 'Write, save and leave in the real Vim',
          place: 'Vim in Git Bash',
          steps: [
            { text: `Open Git Bash and paste this. ${pasteAdvice[computer]}` },
            { command: practiceFolder('start', { 'notes.txt': ['My first file in Vim'] }) },
            { command: startVim('notes.txt') },
            { text: 'Press i, type a word, press Esc. Save with :w and Enter.' },
            { text: 'Delete some letters with x. Try :q and Enter: Vim refuses and says why.' },
            { text: 'Leave with :q! and Enter. Then look at the file:' },
            { command: 'cat notes.txt' },
            { text: 'It has your word, and also the letters you deleted after saving.' },
          ],
        },
        {
          id: 'vim-real-lost',
          kind: 'self-check',
          ask: 'Get lost on purpose, and come back',
          place: 'Vim in Git Bash',
          steps: [
            { text: 'In the same folder, start Vim again:' },
            { command: startVim('notes.txt') },
            {
              text:
                'Press q and then the colon: a window with your old commands opens. Leave it with ' +
                ':q and Enter.',
            },
            {
              text:
                'Press q and then a: the last line says "recording". Press q to stop. Chapter 6 ' +
                'explains it.',
            },
            {
              text:
                'Press Ctrl+Z: Vim is gone and the prompt is back. Vim is only asleep. Type fg and ' +
                'press Enter to wake it up.',
            },
            { text: 'Press Esc twice, then :q! and Enter.' },
          ],
        },
      ],
    },
  ],
});
