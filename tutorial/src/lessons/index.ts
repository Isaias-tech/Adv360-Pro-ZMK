import { COMPUTERS } from '../computer/computer.ts';
import type { Computer } from '../computer/computer.ts';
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
import { withMacNames } from './vim/mac-names.ts';

/** The same on both computers, or a function that gives the version of each. */
type LessonSource = Lesson | ((computer: Computer) => Lesson);

/** In the order they are shown. A lesson opens when the one it needs is finished. */
const SOURCES: readonly LessonSource[] = [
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

function buildLesson(source: LessonSource, computer: Computer): Lesson {
  const lesson = typeof source === 'function' ? source(computer) : source;
  return computer === 'mac' && lesson.track === 'vim' ? withMacNames(lesson) : lesson;
}

function buildLessons(computer: Computer): readonly Lesson[] {
  return SOURCES.map((source) => buildLesson(source, computer));
}

/** Built once: the page compares lessons and exercises by identity. */
const LESSONS: Record<Computer, readonly Lesson[]> = {
  windows: buildLessons('windows'),
  mac: buildLessons('mac'),
};

export function lessonsFor(computer: Computer): readonly Lesson[] {
  return LESSONS[computer];
}

/** The versions of a lesson, one for each computer. */
export function lessonVersions(lessonId: string): Lesson[] {
  return COMPUTERS.flatMap((computer) => LESSONS[computer].filter(({ id }) => id === lessonId));
}
