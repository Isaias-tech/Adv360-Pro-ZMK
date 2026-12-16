import { EditorView } from '@codemirror/view';

/** For both panes. The colours are the page's tokens, which follow the Windows theme by themselves. */
export const paneTheme = EditorView.theme({
  '&': {
    height: '100%',
    backgroundColor: 'var(--sheet)',
    color: 'var(--ink)',
    fontSize: '1rem',
  },
  // The box around both the text and the command line shows the focus.
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': {
    fontFamily: 'var(--font-type)',
    fontVariantLigatures: 'none',
    lineHeight: '1.5',
  },
  '.cm-content': { padding: '8px 0', caretColor: 'var(--ink)' },
  '.cm-line': { padding: '0 12px 0 8px' },

  '.cm-gutters': {
    backgroundColor: 'transparent',
    color: 'var(--ink-2)',
    border: 'none',
    borderRight: '1px solid var(--line)',
  },
  '.cm-lineNumbers .cm-gutterElement': { minWidth: '3ch', padding: '0 8px 0 0' },
  '.cm-differs-gutter .cm-gutterElement': {
    padding: '0 4px 0 8px',
    color: 'var(--wrong)',
    fontWeight: '700',
  },
  '.cm-differs': { backgroundColor: 'color-mix(in srgb, var(--wrong) 12%, transparent)' },

  '.cm-cursor, .cm-dropCursor': { borderLeft: '2px solid var(--ink)' },
  '&.cm-focused .cm-fat-cursor': {
    background: 'var(--ink)',
    color: 'var(--on-ink) !important',
  },
  '&:not(.cm-focused) .cm-fat-cursor': { outline: '1px solid var(--ink) !important' },
  '.cm-selectionBackground, &.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground':
    { background: 'color-mix(in srgb, var(--ink) 26%, transparent)' },
  '&.cm-editor .cm-searchMatch': {
    backgroundColor: 'transparent',
    outline: '1px solid var(--ink)',
  },

  '.cm-panels, .cm-panels.cm-panels-bottom': {
    backgroundColor: 'transparent',
    color: 'var(--ink)',
    border: 'none',
  },
  '.cm-command-line': {
    display: 'flex',
    alignItems: 'center',
    // Beside it, on the same line, the page draws the mode and the position.
    margin: '0 10ch 0 18ch',
    height: '32px',
    fontFamily: 'var(--font-type)',
    fontSize: '0.9375rem',
    overflowX: 'auto',
    whiteSpace: 'pre',
  },
  // Vim's own word for the mode, which the page draws itself.
  '.cm-command-line > span:first-child': { display: 'none' },
  '.cm-command-line > span:last-child': { marginLeft: 'auto' },
  '.cm-command-line input': {
    minWidth: '8ch',
    padding: '0',
    border: 'none',
    outline: 'none',
    background: 'transparent',
    color: 'inherit',
    font: 'inherit',
  },
  // A note about the kind of pattern, which only says what is always so here.
  '.cm-command-line input ~ span, .cm-command-line div > span + span': { display: 'none' },
  '.cm-vim-message': { color: 'var(--wrong) !important' },
});
