import { useEffect, useRef } from 'react';
import { SYSTEM_NAMES } from '../computer/computer.ts';
import type { Computer } from '../computer/computer.ts';
import { FullScreenButton } from './FullScreenButton.tsx';
import styles from './PauseBar.module.css';
import { useComputer } from './useComputer.ts';
import type { FullScreen } from './useFullScreen.ts';

export type PauseReason = 'left' | 'window' | 'lost-full-screen';

function pauseWords(reason: PauseReason, computer: Computer): string {
  switch (reason) {
    case 'left':
      return 'Paused';
    case 'window':
      return 'Paused: you left the window.';
    case 'lost-full-screen': {
      const system = SYSTEM_NAMES[computer];
      return `Paused: you left full screen, so Chrome and ${system} take some shortcuts again.`;
    }
  }
}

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
  const { computer } = useComputer();
  const words = pauseWords(reason, computer);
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
      aria-label={words}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          onContinue();
        }
      }}
    >
      <p className={styles.reason}>{words}</p>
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
