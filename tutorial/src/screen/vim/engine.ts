import { standardKeymap } from '@codemirror/commands';
import { indentUnit } from '@codemirror/language';
import { EditorState, Prec } from '@codemirror/state';
import { EditorView, drawSelection, keymap, lineNumbers, showPanel } from '@codemirror/view';
import { Vim, getCM, vim } from '@replit/codemirror-vim';
import type { VimCommand, VimExercise } from '../../lessons/types.ts';
import { differingLines } from '../../practice/index.ts';
import type { PracticeInput, VimMode } from '../../practice/index.ts';
import { differingMarks } from './differingMarks.ts';
import { paneTheme } from './theme.ts';
import { vimHistory } from './undo.ts';

export interface VimStatus {
  /** As Vim names it: `normal`, `visual line`, `replace`. */
  mode: string;
  line: number;
  column: number;
}

export interface VimEvents {
  onInput: (input: PracticeInput) => void;
  onStatus: (status: VimStatus) => void;
  /** Something to tell the owner about the file. Null when the next key is pressed. */
  onNotice: (notice: string | null) => void;
  onHelp: () => void;
  /** The text moved in its box, so that the wanted text can move with it. */
  onScroll: (place: ScrollToOptions) => void;
  /** While true, keys do nothing. */
  isFrozen: () => boolean;
}

/** The file on disk that the exercise pretends to edit. */
interface VimFile {
  saved: string;
  events: VimEvents;
}

const INDENT = '  ';

/** The commands below are shared by every editor, so each finds its own file here. */
const files = new WeakMap<EditorView, VimFile>();

type CommandHandler = Parameters<typeof Vim.defineEx>[2];
type VimCM = Parameters<CommandHandler>[0];

const UNSAVED_ERROR =
  'E37: No write since last change. Use :wq to save and leave, or :q! to leave without saving.';
const ONE_FILE = 'This exercise has one file. Give the command without a name.';

function textOf(view: EditorView): string {
  return view.state.doc.toString();
}

function fullMode(view: EditorView): string {
  return getCM(view)?.state.vim?.mode ?? 'normal';
}

function judgedMode(view: EditorView): VimMode {
  const mode = fullMode(view);
  if (mode.startsWith('visual')) {
    return 'visual';
  }
  return mode === 'normal' ? 'normal' : 'insert';
}

function openSavedFile(view: EditorView, { saved }: VimFile) {
  view.dispatch({
    changes: { from: 0, to: view.state.doc.length, insert: saved },
    selection: { anchor: 0 },
  });
}

function giveCommands({ saved, events }: VimFile, commands: VimCommand[]) {
  events.onInput({ type: 'vim', text: saved, mode: 'normal', commands });
}

function save(view: EditorView, file: VimFile) {
  file.saved = textOf(view);
  file.events.onNotice('Saved.');
}

/** Vim would close here. The editor opens the file again, in case it is not right yet. */
function leave(view: EditorView, file: VimFile) {
  openSavedFile(view, file);
  file.events.onNotice('You left Vim. The saved text is not right yet, so the file is open again.');
}

function defineCommand(
  name: string,
  shortName: string,
  run: (view: EditorView, file: VimFile, isForced: boolean) => void,
) {
  Vim.defineEx(name, shortName, (cm: VimCM, { argString = '' }) => {
    const view: EditorView = cm.cm6;
    const file = files.get(view);
    if (!file) {
      return;
    }
    const argument = argString.trim();
    if (argument === '' || argument === '!') {
      run(view, file, argument === '!');
    } else {
      file.events.onNotice(ONE_FILE);
    }
  });
}

function saveAndLeave(view: EditorView, file: VimFile) {
  save(view, file);
  leave(view, file);
  giveCommands(file, ['write', 'quit']);
}

defineCommand('write', 'w', (view, file) => {
  save(view, file);
  giveCommands(file, ['write']);
});

defineCommand('quit', 'q', (view, file, isForced) => {
  if (!isForced && textOf(view) !== file.saved) {
    file.events.onNotice(UNSAVED_ERROR);
    return;
  }
  leave(view, file);
  giveCommands(file, ['quit']);
});

defineCommand('wq', 'wq', saveAndLeave);
defineCommand('xit', 'x', saveAndLeave);

defineCommand('edit', 'e', (view, file, isForced) => {
  if (!isForced && textOf(view) !== file.saved) {
    file.events.onNotice('E37: No write since last change. Use :e! to go back to the saved text.');
    return;
  }
  openSavedFile(view, file);
});

/** Registers, searches, options and mappings are shared by all editors: each exercise starts clean. */
function resetVim() {
  Vim.resetVimGlobalState_();
  Vim.mapclear();
  Vim.map('ZZ', ':wq<CR>', 'normal');
  Vim.map('ZQ', ':q!<CR>', 'normal');
  // Vim's own patterns, such as \<name\>, instead of those of JavaScript.
  Vim.setOption('pcre', false);
}

/** The line at the bottom: here Vim shows the keys typed so far, `:` and `/`, and its errors. */
function commandLine(view: EditorView) {
  const dom = document.createElement('div');
  dom.className = 'cm-command-line';
  const cm = getCM(view);
  if (cm) {
    cm.state.statusbar = dom;
  }
  // Vim lets go of its input before it goes back to the text. That is not leaving the exercise.
  dom.addEventListener('focusout', (event) => {
    if (document.hasFocus()) {
      event.stopPropagation();
    }
  });
  return { dom };
}

function startOffset(state: EditorState, cursor: VimExercise['cursor']): number {
  const { line, column } = cursor ?? { line: 1, column: 1 };
  return state.doc.line(line).from + column - 1;
}

export function createVimEditor(
  parent: HTMLElement,
  exercise: VimExercise,
  labels: Record<string, string>,
  events: VimEvents,
): EditorView {
  resetVim();

  // A command can change the text in several steps. Only what it leaves behind is told.
  let isReportDue = false;
  const reportSoon = (view: EditorView) => {
    if (isReportDue) {
      return;
    }
    isReportDue = true;
    queueMicrotask(() => {
      isReportDue = false;
      events.onInput({ type: 'vim', text: textOf(view), mode: judgedMode(view) });
    });
  };
  const showStatus = (view: EditorView) => {
    const { head } = view.state.selection.main;
    const line = view.state.doc.lineAt(head);
    events.onStatus({ mode: fullMode(view), line: line.number, column: head - line.from + 1 });
  };

  const undoSteps = vimHistory((view) => judgedMode(view) === 'insert');
  const firstLook = Prec.highest(
    EditorView.domEventHandlers({
      scroll: (_, { scrollDOM }) => {
        events.onScroll({ left: scrollDOM.scrollLeft, top: scrollDOM.scrollTop });
      },
      keydown: (event, view) => {
        if (events.isFrozen()) {
          return true;
        }
        if (event.key === 'F1') {
          events.onHelp();
          return true;
        }
        undoSteps.onKey(view);
        events.onNotice(null);
        return false;
      },
    }),
  );

  const state = EditorState.create({
    doc: exercise.start,
    extensions: [
      firstLook,
      vim(),
      undoSteps.extension,
      drawSelection({ cursorBlinkRate: 0 }),
      // Visual block is one selection per line.
      EditorState.allowMultipleSelections.of(true),
      differingMarks((text) => differingLines(text, exercise.expected).text),
      lineNumbers(),
      indentUnit.of(INDENT),
      EditorState.tabSize.of(INDENT.length),
      keymap.of([
        { key: 'Tab', run: insertIndent, shift: () => true },
        ...standardKeymap,
      ]),
      showPanel.of(commandLine),
      paneTheme,
      EditorView.contentAttributes.of(labels),
      EditorView.updateListener.of(({ view, docChanged, selectionSet }) => {
        if (docChanged) {
          reportSoon(view);
        }
        if (docChanged || selectionSet) {
          showStatus(view);
        }
      }),
    ],
  });

  const view = new EditorView({ state, parent });
  files.set(view, { saved: exercise.start, events });
  view.dispatch({ selection: { anchor: startOffset(state, exercise.cursor) } });
  getCM(view)?.on('vim-mode-change', () => {
    reportSoon(view);
    showStatus(view);
  });
  return view;
}

/** In normal mode Tab is Ctrl+I, which needs two places to go between: here it only keeps the focus. */
function insertIndent(view: EditorView): boolean {
  if (judgedMode(view) === 'insert') {
    view.dispatch(view.state.replaceSelection(INDENT));
  }
  return true;
}

/** The text to reach, in the same clothes as the editor, so that the lines can be compared. */
export function createWantedPane(parent: HTMLElement, expected: string, label: string): EditorView {
  return new EditorView({
    parent,
    doc: expected,
    extensions: [
      EditorState.readOnly.of(true),
      EditorView.editable.of(false),
      // A click here only looks: the focus stays in the editor.
      EditorView.domEventHandlers({ mousedown: () => true }),
      differingMarks(),
      lineNumbers(),
      EditorState.tabSize.of(INDENT.length),
      paneTheme,
      EditorView.contentAttributes.of({ 'aria-label': label }),
    ],
  });
}
