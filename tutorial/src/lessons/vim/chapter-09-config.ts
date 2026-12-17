import { forComputer } from '../../computer/computer.ts';
import type { Computer } from '../../computer/computer.ts';
import type { Lesson, SelfCheckExercise } from '../types.ts';
import { SYSTEM_VIMRC, pasteAdvice, practiceFolder, startVim } from './practice-folder.ts';
import { lines, paragraph } from './text.ts';

/** Says for each thing the owner's practice file should do whether it does. */
const CHECK_VIMRC = [
  'let s:report = []',
  'function! s:check(name, works)',
  "  call add(s:report, (a:works ? 'ok       ' : 'missing  ') . a:name)",
  'endfunction',
  "call s:check('line numbers', &number)",
  "call s:check('two spaces of indent', &expandtab && &shiftwidth == 2)",
  "call s:check('search ignores case, unless you type capitals', &ignorecase && &smartcase)",
  "call s:check('Space is the leader key', get(g:, 'mapleader', '') ==# ' ')",
  "call s:check('leader and w saves', maparg('<Space>w', 'n') =~? ':w.*<CR>')",
  "call s:check('leader and h hides the matches', maparg('<Space>h', 'n') =~? ':noh.*<CR>')",
  'silent edit check.css',
  "call s:check('four spaces of indent in CSS', &shiftwidth == 4)",
  'silent edit check.js',
  "call s:check('still two in JavaScript', &shiftwidth == 2)",
  "call writefile(s:report, '/dev/stdout')",
  'qall!',
];

const SYSTEM_SETTINGS: Record<Computer, SelfCheckExercise> = {
  windows: {
    id: 'vim-git-settings',
    kind: 'self-check',
    ask: "See what Git's settings do",
    note: 'You only look. Nothing is changed.',
    place: 'Vim in Git Bash',
    steps: [
      { text: 'In the folder of the last task, start Vim with the file that Git installed:' },
      { command: `vim -u ${SYSTEM_VIMRC.windows} -i NONE page.html` },
      { text: 'Type :verbose set clipboard? mouse? and Enter.' },
      { text: 'It says clipboard=unnamed and mouse=, and that both were last set from /etc/vimrc.' },
      { text: 'Leave with :q and Enter.' },
    ],
  },
  mac: {
    id: 'mac-vim-system-settings',
    kind: 'self-check',
    ask: "See what the system's settings do",
    note: 'You only look. Nothing is changed.',
    place: 'Vim in Terminal',
    steps: [
      { text: 'In the folder of the last task, start Vim with the file that macOS installed:' },
      { command: `vim -u ${SYSTEM_VIMRC.mac} -i NONE page.html` },
      { text: 'Type :verbose set backspace? modelines? and Enter.' },
      { text: `It says backspace=2 and modelines=0, and that both were last set from ${SYSTEM_VIMRC.mac}.` },
      { text: 'Leave with :q and Enter.' },
    ],
    sources: ['https://vimhelp.org/starting.txt.html'],
  },
};

export const vimConfig = (computer: Computer): Lesson => ({
  id: 'vim-config',
  track: 'vim',
  title: 'Vim 9: Help and your own settings',
  needs: 'vim-programming',
  finishedApart: computer === 'mac',
  outcome: 'You can look anything up in Vim itself, and make it work your way.',
  keyTable: [
    { keys: ':help dw', meaning: 'help for a command' },
    { keys: ":help 'number'", meaning: 'an option is written in quotes' },
    { keys: ':help i_CTRL-R', meaning: 'i_ is for Insert mode, v_ for a selection' },
    { keys: '<C-]> <C-t>', meaning: 'follow a link in the help, come back' },
    { keys: ':helpgrep word', meaning: 'search the whole help, results in the quickfix list' },
    { keys: ':set number', meaning: 'switch an option on; nonumber switches it off' },
    { keys: ':set sw=4 sw? sw&', meaning: 'give a value, ask for it, back to the default' },
    { keys: ':verbose set sw?', meaning: 'the value, and the file that set it' },
    { keys: ':nnoremap a b', meaning: 'in Normal mode, a does what b does' },
    { keys: ':autocmd', meaning: 'run a command when something happens' },
    { keys: ':source %', meaning: 'read the settings file you are editing' },
  ],
  parts: [
    {
      heading: 'The help is part of Vim',
      text: [
        paragraph(
          'Everything in this course is described in `:help`, and much more. It opens in a window of ' +
            'its own; `:q` closes it. How you write the question says what you mean: `:help dw` is the ' +
            "command, `:help 'number'` the option, `:help :sort` the one with a colon, and `:help i_CTRL-R` " +
            'a key in Insert mode.',
        ),
        paragraph(
          'Words between bars, or in another colour, are links. Ctrl with the closing square bracket ' +
            'follows the one under the cursor, and Ctrl with t comes back. The bracket is on the lowest ' +
            'row, right, so hold the left [LCTRL].',
        ),
      ],
      exercises: [
        {
          id: 'vim-help',
          kind: 'self-check',
          ask: 'Find three answers in the help',
          place: 'Vim in Git Bash',
          steps: [
            { text: `Paste this in Git Bash. ${pasteAdvice[computer]}` },
            { command: practiceFolder('help', { 'answers.txt': ['Answers:'] }) },
            { command: startVim('answers.txt') },
            { text: 'Type :help gU and Enter. Read what gUU does. Close the help with :q.' },
            {
              text:
                "Type :help 'scrolloff' and Enter. Put the cursor on a link and press Ctrl+]. Come back " +
                'with Ctrl+T. Close it with :q.',
            },
            {
              text:
                'Type :helpgrep \\csmart indent and Enter, then :cn for the next result. Quit everything ' +
                'with :qa.',
            },
            {
              text:
                'Later, :help user-manual is a whole book, from the first steps on. It is a good ' +
                'one.',
            },
          ],
        },
      ],
    },
    {
      heading: 'Options',
      text: [
        paragraph(
          'An option is switched on with `:set number` and off with `:set nonumber`, or gets a value: ' +
            '`:set shiftwidth=4`. A question mark behind it asks for the value. Most have a short name: ' +
            '`sw` is `shiftwidth`. What you set like this is gone when you quit.',
        ),
        paragraph(
          'To keep it, write the same lines without the colon into a file. Vim reads it when it ' +
            'starts. A line that begins with a double quote is a comment.',
        ),
      ],
      exercises: [
        {
          id: 'vim-config-options',
          kind: 'vim',
          ask: 'Make a settings file of this list',
          note: 'Each option needs set in front, and the first line becomes a comment.',
          start: lines(
            'What I like',
            'number',
            'expandtab',
            'shiftwidth=2',
            'softtabstop=2',
            'ignorecase',
            'smartcase',
            'incsearch',
            'hlsearch',
            'scrolloff=5',
          ),
          expected: lines(
            '" What I like',
            'set number',
            'set expandtab',
            'set shiftwidth=2',
            'set softtabstop=2',
            'set ignorecase',
            'set smartcase',
            'set incsearch',
            'set hlsearch',
            'set scrolloff=5',
          ),
          fileType: 'vim',
          hint: 'Chapter 4: a block over the first column, with I. Or I once, and then j and the dot.',
          solution: ['I" <Esc>', 'j0', '<C-v>G', 'Iset <Esc>'],
        },
        {
          id: 'vim-options',
          kind: 'self-check',
          ask: 'Ask, change and take back',
          place: 'Vim in Git Bash',
          steps: [
            { text: 'In the folder of the last task, start Vim again:' },
            { command: startVim('answers.txt') },
            { text: 'Type :set sw? and Enter: 2. Type :set sw=8 and Enter, then >>. Eight spaces.' },
            { text: 'Type :set nonumber, then :set relativenumber: each line shows how far away it is.' },
            { text: 'Type :verbose set et? and Enter. It names course.vimrc, the file that set it.' },
            { text: 'Leave with :q! and Enter.' },
          ],
        },
      ],
    },
    {
      heading: 'Your own keys, and settings by file type',
      text: [
        paragraph(
          '`nnoremap` gives a key a new meaning in Normal mode: `nnoremap <leader>w :w<CR>`. The n in ' +
            'front is for Normal mode; `inoremap` is for Insert mode and `vnoremap` for selections. ' +
            '`noremap` means that the right side keeps its original meaning, which avoids surprises.',
        ),
        paragraph(
          'Leader is a key you choose to start your own commands with, so that they do not get in the ' +
            "way of Vim's. `let mapleader = ' '` makes it [SPACE], which on this keyboard is right under " +
            'your left thumb. In Normal mode Space only moves the cursor right, as `l` does, so you lose ' +
            'nothing.',
        ),
        paragraph(
          '`autocmd` runs a command when something happens. `autocmd FileType css setlocal ' +
            'shiftwidth=4` sets the indent for CSS only. Put them in a group that starts with ' +
            '`autocmd!`, so that reading the file twice does not add them twice. `filetype plugin indent ' +
            'on` lets Vim recognise the type at all.',
        ),
      ],
      statements: [{ key: 'SPACE', hand: 'left', finger: 'thumb', place: 'near large key' }],
      exercises: [
        {
          id: 'vim-config-types',
          kind: 'vim',
          ask: 'Add the same for python with 4, go with 8 and make with 8',
          start: lines(
            'filetype plugin indent on',
            '',
            'augroup indent_by_type',
            '  autocmd!',
            '  autocmd FileType css setlocal shiftwidth=2',
            'augroup END',
          ),
          expected: lines(
            'filetype plugin indent on',
            '',
            'augroup indent_by_type',
            '  autocmd!',
            '  autocmd FileType css setlocal shiftwidth=2',
            '  autocmd FileType python setlocal shiftwidth=4',
            '  autocmd FileType go setlocal shiftwidth=8',
            '  autocmd FileType make setlocal shiftwidth=8',
            'augroup END',
          ),
          fileType: 'vim',
          hint: 'yy and 3p on line 5. Then w to the type, cw, and $ with r for the number.',
          solution: [
            '5G',
            'yy3p',
            '2w',
            'cwpython<Esc>',
            '$r4',
            'j^2w',
            'cwgo<Esc>',
            '$r8',
            'j^2w',
            'cwmake<Esc>',
            '$r8',
          ],
        },
        {
          id: 'vim-own-config',
          kind: 'self-check',
          ask: 'Write a settings file of your own, and let a script check it',
          note: 'It lives in the practice folder. Your real Vim settings are not touched.',
          place: 'Vim in Git Bash',
          steps: [
            { text: 'Paste this in Git Bash.' },
            {
              command: practiceFolder('config', {
                'my.vimrc': ['set nocompatible', 'filetype plugin indent on', ''],
                'check.vim': CHECK_VIMRC,
              }),
            },
            { command: startVim('my.vimrc') },
            {
              text:
                'Add lines for: line numbers; expandtab and an indent of 2; ignorecase and ' +
                'smartcase.',
            },
            {
              text:
                'Make Space the leader key. Then map leader and w to :w, and leader and h to ' +
                ':nohlsearch.',
            },
            { text: 'Add a group with an autocmd that gives CSS an indent of 4. Save and quit.' },
            { command: 'vim -u my.vimrc -i NONE -es -S check.vim' },
            { text: 'It prints ok or missing for each. Correct your file until all eight are ok.' },
            { text: 'Then start Vim with it, change something, and press Space and w:' },
            { command: 'vim -u my.vimrc -i NONE my.vimrc' },
          ],
        },
      ],
    },
    {
      heading: forComputer(computer, {
        windows: 'What comes along, and what Git changed',
        mac: 'What comes along, and what macOS changed',
      }),
      text: [
        paragraph(
          'Some packages come with Vim and wait to be switched on. `packadd! matchit` in a settings file ' +
            'teaches `%` to jump between HTML tags. `packadd! cfilter` adds `:Cfilter /word/`, which ' +
            'keeps only the matching lines of the quickfix list.',
        ),
        ...forComputer(computer, {
          windows: [
            paragraph(
              'The Vim that Git installed reads `/etc/vimrc` first. It sends every yank and every delete to ' +
                'the Windows clipboard, switches the mouse off, keeps the indent on a new line, and opens a file ' +
                'where you left it. That is why Vim outside this course feels different, above all `p`.',
            ),
            paragraph(
              'Your own file is `.vimrc` in your home folder, and it is read after that one. You have none ' +
                'yet. When you want one, the file you just wrote is a good start. `set clipboard=` in it keeps your ' +
                'registers and the clipboard apart.',
            ),
          ],
          mac: [
            paragraph(
              'The Vim of macOS reads `/usr/share/vim/vimrc` first. It is short: it lets Backspace delete ' +
                'everything, and it switches off the settings that Vim would use for someone without a file of ' +
                'their own. That is why Vim outside this course shows no colours.',
            ),
            paragraph(
              'Your own file is `.vimrc` in your home folder, and it is read after that one. If you have none ' +
                'yet, the file you just wrote is a good start.',
            ),
          ],
        }),
      ],
      exercises: [
        {
          id: 'vim-packages',
          kind: 'self-check',
          ask: 'Teach % to jump between tags',
          place: 'Vim in Git Bash',
          steps: [
            { text: 'Paste this in Git Bash.' },
            {
              command: practiceFolder('packages', {
                'page.html': [
                  '<main>',
                  '  <section>',
                  '    <p>First</p>',
                  '  </section>',
                  '  <section>',
                  '    <p>Second</p>',
                  '  </section>',
                  '</main>',
                ],
              }),
            },
            { command: startVim("--cmd 'packadd! matchit' page.html") },
            { text: 'On the word main in line 1, press %. You are at the last line. % brings you back.' },
            { text: 'Try it on section. Then leave with :q and Enter.' },
          ],
        },
        SYSTEM_SETTINGS[computer],
      ],
    },
  ],
});
