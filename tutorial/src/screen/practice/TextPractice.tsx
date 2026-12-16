import { useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, RefObject } from 'react';
import type { Keystroke } from '../../keyboard/index.ts';
import type { TextExercise } from '../../lessons/types.ts';
import type { PracticeProps } from './props.ts';
import styles from './TextPractice.module.css';
import { WantedText } from './WantedText.tsx';

interface Props extends PracticeProps<TextExercise> {
  heldRef: RefObject<readonly string[]>;
  describedBy: string;
}

function countLines(text: string): number {
  return text.split('\n').length;
}

export function TextPractice({ exercise, state, onInput, heldRef, describedBy }: Props) {
  // Kept as typed: the judge's text is normalized, and writing that back could move the cursor.
  const [text, setText] = useState(exercise.start ?? '');
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const lastKey = useRef<Keystroke | undefined>(undefined);
  const capsLock = useRef(false);
  const fieldId = useId();
  const wantedId = useId();
  const isEdit = exercise.start !== undefined;
  const language = exercise.layout === 'es' ? 'es' : 'en';

  useEffect(() => {
    const at = exercise.cursor ?? (exercise.start ?? '').length;
    fieldRef.current?.setSelectionRange(at, at);
  }, [exercise]);

  const change = (next: string) => {
    setText(next);
    onInput({ type: 'text', text: next, lastKey: lastKey.current, capsLock: capsLock.current });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    const { code, key, shiftKey, ctrlKey, altKey, metaKey } = event;
    const wentDownElsewhere = event.repeat && !heldRef.current.includes(code);
    if (wentDownElsewhere) {
      event.preventDefault();
      return;
    }
    const isPlain = !ctrlKey && !altKey && !metaKey;
    // With an accent waiting, Chrome names the accented letter, which no single key has.
    const isKeyItself = isPlain && !state.accentPending;
    lastKey.current = isKeyItself ? { code, character: key, shift: shiftKey } : undefined;
    capsLock.current = event.getModifierState('CapsLock');

    if (key === 'Dead') {
      onInput({ type: 'accent' });
    }
    if (key === 'Tab' && isPlain && !shiftKey && exercise.expected.includes('\t')) {
      event.preventDefault();
      const field = event.currentTarget;
      field.setRangeText('\t', field.selectionStart, field.selectionEnd, 'end');
      change(field.value);
    }
  };

  return (
    <div className={styles.text}>
      <p className={styles.label}>{isEdit ? 'Make it this' : 'Type this'}</p>
      <div id={wantedId} lang={language}>
        <WantedText
          expected={exercise.expected}
          typed={isEdit ? null : state.text}
          isWrong={state.status === 'wrong'}
        />
      </div>
      <label className={styles.label} htmlFor={fieldId}>
        {isEdit ? 'Your text' : 'Type here'}
      </label>
      <textarea
        ref={fieldRef}
        id={fieldId}
        className={styles.field}
        data-status={state.status}
        lang={language}
        style={{ '--lines': countLines(exercise.expected) } as CSSProperties}
        value={text}
        readOnly={state.status === 'passed'}
        aria-describedby={`${wantedId} ${describedBy}`}
        aria-invalid={state.status === 'wrong'}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        onKeyDown={onKeyDown}
        onChange={(event) => change(event.target.value)}
      />
    </div>
  );
}
