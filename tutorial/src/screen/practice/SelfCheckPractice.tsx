import { useState } from 'react';
import type { SelfCheckExercise, SelfCheckStep } from '../../lessons/types.ts';
import { exerciseLines } from '../words.ts';
import type { PracticeProps } from './props.ts';
import styles from './SelfCheckPractice.module.css';

function explain(exercise: SelfCheckExercise): string {
  const { chord, effect, place } = exercise;
  const names = exerciseLines(exercise, chord ?? null).map(({ name }) => name);
  const subject = names.length > 0 ? names.join('+') : 'this';
  const here = effect ? ` Pressing it here would ${effect}.` : '';
  return `This page cannot see ${subject}.${here} Try it in ${place}, then come back.`;
}

function CopyButton({ command }: { command: string }) {
  const [isCopied, setIsCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(command);
    setIsCopied(true);
  };
  return (
    <button type="button" className="button-quiet" aria-label={`Copy ${command}`} onClick={copy}>
      {isCopied ? 'Copied' : 'Copy'}
    </button>
  );
}

function Step({ step }: { step: SelfCheckStep }) {
  if ('text' in step) {
    return <li>{step.text}</li>;
  }
  return (
    <li>
      <code className={styles.command}>{step.command}</code>
      <CopyButton command={step.command} />
    </li>
  );
}

/** Something to do outside the page. Only the owner can say that it worked. */
export function SelfCheckPractice({ exercise, state, onInput }: PracticeProps<SelfCheckExercise>) {
  return (
    <div className={styles.check}>
      <p>{explain(exercise)}</p>
      {exercise.steps && (
        <ol className={styles.steps}>
          {exercise.steps.map((step, index) => (
            <Step key={index} step={step} />
          ))}
        </ol>
      )}
      <div className={styles.answers}>
        <button
          type="button"
          className="button"
          data-first-focus=""
          disabled={state.status === 'passed'}
          onClick={() => onInput({ type: 'confirm' })}
        >
          I did it
        </button>
        <a className="button-quiet" href="#/">
          Not now
        </a>
      </div>
    </div>
  );
}
