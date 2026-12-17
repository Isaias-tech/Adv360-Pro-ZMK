import { useRef } from 'react';
import type { KeyboardEvent, RefObject } from 'react';
import { keyForCode, matchesLayout, matchingKeys } from '../../keyboard/index.ts';
import type { Chord, KeyName, Layout } from '../../keyboard/index.ts';
import type { PracticeInput, PracticeState } from '../../practice/index.ts';
import { useComputer } from '../useComputer.ts';
import { releaseIsPress } from '../useHeldKeys.ts';
import { chordLabels } from '../words.ts';
import styles from './KeysPractice.module.css';

interface Props {
  steps: readonly Chord[];
  layout: Layout;
  state: PracticeState;
  onInput: (input: PracticeInput) => void;
  onWrongLayout: () => void;
  held: readonly string[];
  heldRef: RefObject<readonly string[]>;
  labelledBy: string;
  describedBy: string;
}

interface StepProps {
  chord: Chord;
  isDone: boolean;
  isCurrent: boolean;
  heldKeys: readonly (KeyName | null)[];
}

function Step({ chord, isDone, isCurrent, heldKeys }: StepProps) {
  const { computer } = useComputer();
  const isHeld = (index: number) => {
    const modifier = chord.held?.[index];
    return modifier !== undefined && matchingKeys(modifier).some((key) => heldKeys.includes(key));
  };
  return (
    <li
      className={styles.step}
      data-done={isDone || undefined}
      data-current={isCurrent || undefined}
    >
      {chordLabels(chord, computer).map((label, index) => (
        <kbd key={label} data-held={(isCurrent && isHeld(index)) || undefined}>
          {label}
        </kbd>
      ))}
      {isDone && (
        <svg className={styles.check} viewBox="0 0 10 10" role="img" aria-label="done">
          <path d="M1.5 5.5 L4 8 L8.5 2" />
        </svg>
      )}
    </li>
  );
}

/** The row of keys to press. While it has the focus, every key belongs to the exercise. */
export function KeysPractice(props: Props) {
  const { steps, layout, state, onInput, onWrongLayout, held, heldRef } = props;
  const { computer } = useComputer();

  // Both Shifts leave the exercise, so one that is not asked for is judged only when let go alone.
  const waitingShift = useRef<string | null>(null);

  const onKeyDown = (event: KeyboardEvent) => {
    event.preventDefault();
    if (event.repeat) {
      return;
    }
    const { code, key, shiftKey, ctrlKey, altKey, metaKey } = event;
    const isPlain = !ctrlKey && !altKey && !metaKey;
    if (isPlain && !matchesLayout({ code, character: key, shift: shiftKey }, layout)) {
      onWrongLayout();
      return;
    }
    const isOtherShift = key === 'Shift' && keyForCode(code) !== steps[state.done]?.key;
    if (isOtherShift) {
      const isFirst = !heldRef.current.some((other) => other !== code && other.startsWith('Shift'));
      waitingShift.current = isFirst ? code : null;
      return;
    }
    waitingShift.current = null;
    onInput({ type: 'press', code, held: heldRef.current });
  };

  const onKeyUp = (event: KeyboardEvent) => {
    // Releasing Alt would otherwise open Chrome's menu.
    event.preventDefault();
    if (event.code === waitingShift.current || releaseIsPress(event.code, computer)) {
      waitingShift.current = null;
      onInput({ type: 'press', code: event.code, held: heldRef.current });
    }
  };

  return (
    <div
      className={styles.run}
      tabIndex={0}
      role="application"
      aria-labelledby={props.labelledBy}
      aria-describedby={props.describedBy}
      onKeyDown={onKeyDown}
      onKeyUp={onKeyUp}
    >
      <ol className={styles.steps}>
        {steps.map((chord, step) => (
          <Step
            key={step}
            chord={chord}
            isDone={step < state.done}
            isCurrent={step === state.done}
            heldKeys={held.map(keyForCode)}
          />
        ))}
      </ol>
    </div>
  );
}
