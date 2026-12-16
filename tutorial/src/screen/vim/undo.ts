import { history, redo, redoDepth, undo, undoDepth } from '@codemirror/commands';
import type { Extension } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { CodeMirror, Vim } from '@replit/codemirror-vim';

/** Every change is an entry of its own, so a long text typed at once needs many. */
const ENTRIES_KEPT = 10_000;

/** For each command that changed the text, how many entries the history had before it. */
const commandStarts = new WeakMap<EditorView, number[]>();

function undoCommand(view: EditorView) {
  const depth = undoDepth(view.state);
  const start = commandStarts.get(view)?.findLast((each) => each < depth) ?? 0;
  while (undoDepth(view.state) > start && undo(view));
}

function redoCommand(view: EditorView) {
  const depth = undoDepth(view.state);
  const end = commandStarts.get(view)?.find((each) => each > depth) ?? Infinity;
  while (redoDepth(view.state) > 0 && undoDepth(view.state) < end && redo(view));
}

type VimCM = Parameters<typeof CodeMirror.commands.undo>[0];

// The package undoes by entry, which would take back a word that was typed letter by letter.
CodeMirror.commands.undo = (cm: VimCM) => undoCommand(cm.cm6);
CodeMirror.commands.redo = (cm: VimCM) => redoCommand(cm.cm6);
Vim.defineEx('undo', 'u', (cm) => undoCommand(cm.cm6));
Vim.defineEx('redo', 'red', (cm) => redoCommand(cm.cm6));

/**
 * Undo as Vim does it: one command at a time, with everything typed in one stay in insert mode.
 * `onKey` is to be called before each key.
 */
export function vimHistory(isInserting: (view: EditorView) => boolean): {
  extension: Extension;
  onKey: (view: EditorView) => void;
} {
  let startsCommand = true;
  return {
    onKey: (view) => {
      startsCommand ||= !isInserting(view);
    },
    extension: [
      history({ minDepth: ENTRIES_KEPT, newGroupDelay: 0 }),
      EditorView.updateListener.of(({ view, startState, transactions }) => {
        const isEdit = transactions.some(
          (each) => each.docChanged && !each.isUserEvent('undo') && !each.isUserEvent('redo'),
        );
        if (!isEdit || !startsCommand) {
          return;
        }
        startsCommand = false;
        const depth = undoDepth(startState);
        const undone = commandStarts.get(view) ?? [];
        commandStarts.set(view, [...undone.filter((each) => each < depth), depth]);
      }),
    ],
  };
}
