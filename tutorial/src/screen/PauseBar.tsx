import { useEffect, useRef } from 'react';
import { FullScreenButton } from './FullScreenButton.tsx';
import styles from './PauseBar.module.css';
import type { FullScreen } from './useFullScreen.ts';

export type PauseReason = 'left' | 'window' | 'lost-full-screen';

const PAUSE_WORDS: Record<PauseReason, string> = {
  left: 'Paused',
  window: 'Paused: you left the window.',
  'lost-full-screen':
    'Paused: you left full screen, so Chrome and Windows take some shortcuts again.',
};

interface Props {
  reason: PauseReason;
  onContinue: () => void;
  onStartAgain: () => void;
  /** Null for an exercise that only the page can pass. */
  onCount: (() => void) | null;
  fullScreen: FullScreen;
}

/** False when the owner already went to another control, such as a link in the header. */
function isFocusFree(): boolean {
  const active = document.activeElement;
  return !active || active === document.body || active.closest('[inert]') !== null;
}

/** The way out of an exercise: here Tab, Enter and Esc do what they always do. */
export function PauseBar({ reason, onContinue, onStartAgain, onCount, fullScreen }: Props) {
  const continueRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isFocusFree()) {
      continueRef.current?.focus({ preventScroll: true });
    }
  }, []);

  return (
    <div
      className={styles.bar}
      role="group"
      aria-label={PAUSE_WORDS[reason]}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          onContinue();
        }
      }}
    >
      <p className={styles.reason}>{PAUSE_WORDS[reason]}</p>
      <button ref={continueRef} type="button" className="button" data-first-focus="" onClick={onContinue}>
        Continue
      </button>
      <button type="button" className="button-secondary" onClick={onStartAgain}>
        Start again
      </button>
      {onCount && (
        <button type="button" className="button-secondary" onClick={onCount}>
          Count it: it went somewhere else
        </button>
      )}
      {reason === 'lost-full-screen' && <FullScreenButton fullScreen={fullScreen} />}
      <a className="button-quiet" href="#/">
        Lessons
      </a>
    </div>
  );
}
