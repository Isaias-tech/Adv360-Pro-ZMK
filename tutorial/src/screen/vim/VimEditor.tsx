import type { EditorView } from '@codemirror/view';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { differingLines } from '../../practice/index.ts';
import { setDifferingLines } from './differingMarks.ts';
import { createVimEditor, createWantedPane } from './engine.ts';
import type { VimStatus } from './engine.ts';
import { finishWords } from './messages.ts';
import { VimFrame } from './VimFrame.tsx';
import type { VimPracticeProps } from './VimPractice.tsx';
import styles from './VimPractice.module.css';

type Help = 'none' | 'hint' | 'keys';

function startStatus({ cursor }: VimPracticeProps['exercise']): VimStatus {
  return { mode: 'normal', line: cursor?.line ?? 1, column: cursor?.column ?? 1 };
}

/** The page pauses when the focus leaves. An editor that makes room for a new one is not that. */
function closeQuietly(view: EditorView, box: HTMLElement) {
  const keepInside = (event: FocusEvent) => event.stopPropagation();
  box.addEventListener('focusout', keepInside);
  view.destroy();
  box.removeEventListener('focusout', keepInside);
}

export default function VimEditor(props: VimPracticeProps) {
  const { exercise, state, paused, onInput, describedBy, onKeysShown } = props;
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState(() => startStatus(exercise));
  const [notice, setNotice] = useState<string | null>(null);
  const [help, setHelp] = useState<Help>('none');
  const editorBox = useRef<HTMLDivElement>(null);
  const wantedBox = useRef<HTMLDivElement>(null);
  const editor = useRef<EditorView>(null);
  const wanted = useRef<EditorView>(null);

  const isPassed = state.status === 'passed';
  const nextHelp: Help | null =
    help === 'none' ? 'hint' : help === 'hint' && !exercise.hidesSolution ? 'keys' : null;

  const showHelp = () => {
    if (!nextHelp) {
      return;
    }
    setHelp(nextHelp);
    if (nextHelp === 'keys') {
      onKeysShown();
    }
  };

  const giveInput = useEffectEvent(onInput);
  const onHelp = useEffectEvent(showHelp);
  const isFrozen = useEffectEvent(() => isPassed);

  useEffect(() => {
    const labels = { 'aria-label': 'Your text', 'aria-describedby': describedBy };
    const box = editorBox.current!;
    const view = createVimEditor(box, exercise, labels, {
      onInput: (input) => giveInput(input),
      onStatus: setStatus,
      onNotice: setNotice,
      onHelp: () => onHelp(),
      onScroll: (place) => wanted.current?.scrollDOM.scrollTo(place),
      isFrozen: () => isFrozen(),
    });
    editor.current = view;
    return () => {
      closeQuietly(view, box);
    };
  }, [exercise, attempt, describedBy]);

  useEffect(() => {
    if (!paused) {
      editor.current?.focus();
    }
  }, [paused, attempt]);

  useEffect(() => {
    const view = createWantedPane(wantedBox.current!, exercise.expected, 'Make it this');
    wanted.current = view;
    return () => view.destroy();
  }, [exercise]);

  useEffect(() => {
    const { expected } = differingLines(state.text, exercise.expected);
    wanted.current?.dispatch({ effects: setDifferingLines.of(expected) });
  }, [state.text, exercise]);

  const startAgain = () => {
    setAttempt(attempt + 1);
    setStatus(startStatus(exercise));
    setNotice(null);
    onInput({ type: 'vim', text: exercise.start, mode: 'normal' });
  };

  const mode = status.mode.toUpperCase();
  const message = isPassed ? null : (finishWords(exercise, state, status.mode) ?? notice);

  return (
    <div className={styles.practice}>
      <VimFrame
        exercise={exercise}
        isPassed={isPassed}
        wanted={<div className={styles.pane} ref={wantedBox} />}
        editor={
          <>
            <div
              className={styles.pane}
              ref={editorBox}
              data-empty={state.text === '' || undefined}
            />
            <span className={styles.mode} data-mode={status.mode.split(' ')[0]} aria-hidden>
              {mode}
            </span>
            <span className={styles.position} aria-hidden>
              {status.line}:{status.column}
            </span>
          </>
        }
      />
      <p className="visually-hidden" role="status">
        {status.mode} mode
      </p>
      <p className={styles.message} role="status">
        {message}
      </p>
      {help !== 'none' && (
        <dl className={styles.help}>
          <dt>Hint</dt>
          <dd>{exercise.hint}</dd>
          {help === 'keys' && (
            <>
              <dt>Keys</dt>
              <dd>
                <ol className={styles.keys}>
                  {exercise.solution.map((keys, index) => (
                    <li key={index}>
                      <code>{keys}</code>
                    </li>
                  ))}
                </ol>
              </dd>
            </>
          )}
        </dl>
      )}
      <div className={styles.buttons}>
        {nextHelp && (
          <button
            type="button"
            className="button-secondary"
            aria-keyshortcuts="F1"
            onClick={() => {
              showHelp();
              editor.current?.focus();
            }}
          >
            {nextHelp === 'hint' ? 'Show a hint' : 'Show the keys'}
            <kbd className={styles.shortcut}>F1</kbd>
          </button>
        )}
        <button type="button" className="button-quiet" onClick={startAgain}>
          Start again
        </button>
      </div>
    </div>
  );
}
