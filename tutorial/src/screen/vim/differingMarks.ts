import { StateEffect, StateField } from '@codemirror/state';
import type { EditorState, Extension } from '@codemirror/state';
import { Decoration, EditorView, GutterMarker, gutter } from '@codemirror/view';
import type { DecorationSet } from '@codemirror/view';

export const setDifferingLines = StateEffect.define<readonly number[]>();

class DiffersMarker extends GutterMarker {
  override toDOM() {
    return document.createTextNode('≠');
  }
}

const differs = new DiffersMarker();
const differingLine = Decoration.line({ class: 'cm-differs' });

function decorate(state: EditorState, lines: readonly number[]): DecorationSet {
  return Decoration.set(lines.map((line) => differingLine.range(state.doc.line(line).from)));
}

/**
 * Marks lines with a sign and a tint. With `findLines` they follow the text; without it they are
 * those of the last `setDifferingLines`.
 */
export function differingMarks(findLines?: (text: string) => readonly number[]): Extension {
  const find = (state: EditorState) =>
    decorate(state, findLines ? findLines(state.doc.toString()) : []);

  const marks = StateField.define<DecorationSet>({
    create: find,
    update: (value, transaction) => {
      const given = transaction.effects.find((effect) => effect.is(setDifferingLines));
      if (given) {
        return decorate(transaction.state, given.value);
      }
      return transaction.docChanged ? find(transaction.state) : value;
    },
    provide: (field) => EditorView.decorations.from(field),
  });

  return [
    marks,
    gutter({
      class: 'cm-differs-gutter',
      lineMarker: (view, { from }) => {
        let isMarked = false;
        view.state.field(marks).between(from, from, () => {
          isMarked = true;
        });
        return isMarked ? differs : null;
      },
      lineMarkerChange: ({ startState, state }) => startState.field(marks) !== state.field(marks),
      initialSpacer: () => differs,
    }),
  ];
}
