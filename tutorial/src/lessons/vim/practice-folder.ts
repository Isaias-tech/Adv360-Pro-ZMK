import type { Computer } from '../../computer/computer.ts';

/**
 * The tasks in the installed Vim work in a folder of their own below `/tmp`, and start Vim with
 * the settings below. So they neither read nor change the owner's files and Vim configuration.
 */
const PRACTICE_ROOT = '/tmp/vim-course';

export const pasteAdvice: Record<Computer, string> = {
  windows:
    'To paste there, click with the right mouse button, and choose Paste if a menu opens: this keyboard has ' +
    'no Insert key.',
  mac: 'To paste there, press Cmd+V, and then Enter.',
};

/** The settings that the system's own Vim reads before those of the owner. */
export const SYSTEM_VIMRC: Record<Computer, string> = {
  windows: '/etc/vimrc',
  mac: '/usr/share/vim/vimrc',
};

/** `-u` names the only configuration file to read, and `-i NONE` leaves no history behind. */
const VIM = 'vim -u course.vimrc -i NONE';

const COURSE_VIMRC = [
  'set nocompatible',
  'filetype plugin indent on',
  'syntax on',
  'set number ruler showcmd laststatus=2',
  'set backspace=indent,eol,start',
  'set autoindent expandtab shiftwidth=2 softtabstop=2',
  'set hidden noswapfile wildmenu incsearch hlsearch',
  'set ttimeout ttimeoutlen=50',
  'let g:netrw_dirhistmax = 0',
];

function writeFile(name: string, rows: readonly string[]): string {
  return [`cat > ${name} <<'END'`, ...rows, 'END'].join('\n');
}

/**
 * The command that makes the folder of a task and enters it. What an earlier try left in that folder
 * is deleted first. `name` is always a fixed word from the lessons, never something typed.
 */
export function practiceFolder(name: string, files: Record<string, readonly string[]>): string {
  const folder = `${PRACTICE_ROOT}/${name}`;
  const subfolders = Object.keys(files)
    .filter((file) => file.includes('/'))
    .map((file) => `${folder}/${file.slice(0, file.lastIndexOf('/'))}`);
  return [
    `cd /tmp && rm -rf ${folder} && mkdir -p ${[...new Set([folder, ...subfolders])].join(' ')} && cd ${folder}`,
    writeFile('course.vimrc', COURSE_VIMRC),
    ...Object.entries(files).map(([file, rows]) => writeFile(file, rows)),
  ].join('\n');
}

/** `target` is what follows the settings: a file, or more options and files. */
export function startVim(target: string): string {
  return `${VIM} ${target}`;
}
