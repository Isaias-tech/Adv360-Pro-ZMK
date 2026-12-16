import { codeSymbols } from './code-symbols.ts';
import { columns } from './columns.ts';
import { editing } from './editing.ts';
import { english } from './english.ts';
import { layers } from './layers.ts';
import { modifiers } from './modifiers.ts';
import { mouse } from './mouse.ts';
import { movedKeys } from './moved-keys.ts';
import { shortcuts } from './shortcuts.ts';
import { spanish } from './spanish.ts';
import { thumbs } from './thumbs.ts';
import type { Lesson } from './types.ts';
import { vimStart } from './vim/chapter-01-start.ts';
import { vimMoving } from './vim/chapter-02-moving.ts';
import { vimChanging } from './vim/chapter-03-changing.ts';
import { vimObjects } from './vim/chapter-04-objects.ts';
import { vimSearch } from './vim/chapter-05-search.ts';
import { vimRegisters } from './vim/chapter-06-registers.ts';
import { vimFiles } from './vim/chapter-07-files.ts';
import { vimProgramming } from './vim/chapter-08-programming.ts';
import { vimConfig } from './vim/chapter-09-config.ts';
import { vimTasks } from './vim/chapter-10-tasks.ts';

/** In the order they are shown. A lesson opens when the one it needs is finished. */
export const lessons: readonly Lesson[] = [
  columns,
  thumbs,
  modifiers,
  movedKeys,
  layers,
  codeSymbols,
  editing,
  mouse,
  shortcuts,
  vimStart,
  vimMoving,
  vimChanging,
  vimObjects,
  vimSearch,
  vimRegisters,
  vimFiles,
  vimProgramming,
  vimConfig,
  vimTasks,
  english,
  spanish,
];
