import { useEffect, useId, useRef, useState } from 'react';
import type { FocusEvent, ReactNode } from 'react';
import { SYSTEM_NAMES } from '../computer/computer.ts';
import { BASE_LAYER, cueChord, keyboard } from '../keyboard/index.ts';
import type { Exercise } from '../lessons/types.ts';
import { expectedCue, pageCanSee } from '../practice/index.ts';
import type { PassedBy } from '../progress/progress.ts';
import styles from './ExerciseView.module.css';
import { focusPractice } from './focusPractice.ts';
import { KeyboardDrawing } from './keyboard/KeyboardDrawing.tsx';
import { PauseBar } from './PauseBar.tsx';
import type { PauseReason } from './PauseBar.tsx';
import { PracticeArea, currentChord } from './practice/PracticeArea.tsx';
import { StepInstruction } from './StepInstruction.tsx';
import { useComputer } from './useComputer.ts';
import { useExercise } from './useExercise.ts';
import type { FullScreen } from './useFullScreen.ts';
import { useHeldKeys } from './useHeldKeys.ts';
import { useIdle } from './useIdle.ts';
import { useKeyboardFold } from './useKeyboardFold.ts';
import { firstChord } from './vim/firstChord.ts';
import {
  LEAVE_WORDS,
  exerciseLines,
  mistakeWords,
  stepSentence,
  wrongLayoutWords,
} from './words.ts';

/** In milliseconds. */
const LEAVE_AFTER = 700;
const SHOW_KEY_AFTER = 4000;
const OFFER_COUNT_AFTER = 6000;
/** A key still down after this long has lost its release. */
const NEXT_AT_LATEST = 2000;
const NEXT_AFTER_KEYS = 450;
const NEXT_AFTER_TEXT = 700;

interface Props {
  exercise: Exercise;
  /** The text to read, beside or below the exercise. */
  explanation: ReactNode;
  fullScreen: FullScreen;
  onPassed: (passedBy: PassedBy) => void;
  onNext: () => void;
}

function startText(exercise: Exercise): string {
  return ('start' in exercise && exercise.start) || '';
}

function fullScreenWords({ status }: FullScreen, canBeTaken: boolean): string | null {
  switch (status) {
    case 'off':
    case 'lost':
      return canBeTaken ? 'In full screen, Chrome leaves more shortcuts to this page.' : null;
    case 'locked':
      return canBeTaken ? 'Shortcuts now come to this page. Hold Esc to leave full screen.' : null;
    case 'unlocked':
      return (
        'Chrome did not hand over the shortcuts. Go on as usual: when one is taken, count it ' +
        'yourself.'
      );
    case 'refused':
      return 'Chrome did not open full screen. You can go on in the window.';
  }
}

/** Saves a passed exercise at once, and goes on after a moment, when every key is up. */
function usePassing(
  passedBy: PassedBy | null,
  pauseBefore: number,
  isEveryKeyUp: boolean,
  { onPassed, onNext }: Pick<Props, 'onPassed' | 'onNext'>,
) {
  const [hasWaited, setHasWaited] = useState(false);
  const [isOverdue, setIsOverdue] = useState(false);
  const callbacks = useRef({ onPassed, onNext });
  useEffect(() => {
    callbacks.current = { onPassed, onNext };
  });

  useEffect(() => {
    if (!passedBy) {
      return;
    }
    callbacks.current.onPassed(passedBy);
    const timer = setTimeout(() => setHasWaited(true), pauseBefore);
    const latest = setTimeout(() => setIsOverdue(true), NEXT_AT_LATEST);
    return () => {
      clearTimeout(timer);
      clearTimeout(latest);
    };
  }, [passedBy, pauseBefore]);

  const mayGoOn = isOverdue || (hasWaited && isEveryKeyUp);
  useEffect(() => {
    if (mayGoOn) {
      callbacks.current.onNext();
    }
  }, [mayGoOn]);
}

/** Asks before the tab closes, so that a stray Ctrl+W does not lose a text. */
function useCloseWarning(isNeeded: boolean) {
  useEffect(() => {
    if (!isNeeded) {
      return;
    }
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [isNeeded]);
}

/** The shell around every kind of exercise: what to do, the part that listens, and the keyboard. */
export function ExerciseView({ exercise, explanation, fullScreen, onPassed, onNext }: Props) {
  const { practice, mark, wrongLayout, inputs, sendInput, reportWrongLayout, restart } =
    useExercise(exercise);
  const { computer } = useComputer();
  const { held, heldRef } = useHeldKeys(computer);
  const [pause, setPause] = useState<PauseReason | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [helpsShown, setHelpsShown] = useState(0);
  const [isKeyboardShown, toggleKeyboard] = useKeyboardFold();
  const areaRef = useRef<HTMLDivElement>(null);
  const askId = useId();
  const leaveId = useId();

  const layout = exercise.layout ?? 'us';
  const isPassed = practice.status === 'passed';
  const isVim = exercise.kind === 'vim';
  const isWriting = exercise.kind === 'text' || isVim;
  const isListening = pageCanSee(exercise, fullScreen.status === 'locked');
  const isRunning = isListening && !pause && !isPassed;
  const canBeTaken =
    exercise.kind === 'self-check' || (exercise.kind === 'keys' && exercise.canBeTaken === true);

  usePassing(practice.passedBy, isWriting ? NEXT_AFTER_TEXT : NEXT_AFTER_KEYS, held.length === 0, {
    onPassed,
    onNext,
  });
  useCloseWarning(isWriting && !isPassed && practice.text !== startText(exercise));

  const isLeaving =
    isRunning && held.includes('ShiftLeft') && held.includes('ShiftRight');
  useEffect(() => {
    if (!isLeaving) {
      return;
    }
    const timer = setTimeout(() => setPause('left'), LEAVE_AFTER);
    return () => clearTimeout(timer);
  }, [isLeaving]);

  const lastFullScreenStatus = useRef(fullScreen.status);
  useEffect(() => {
    const wasJustLost =
      fullScreen.status === 'lost' && lastFullScreenStatus.current !== 'lost';
    lastFullScreenStatus.current = fullScreen.status;
    if (wasJustLost) {
      setPause('lost-full-screen');
    }
  }, [fullScreen.status]);

  useEffect(() => {
    // Not returned: Chrome gives a promise, which React would call to clean up.
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (!pause) {
      focusPractice(areaRef.current);
    }
  }, [pause, attempt, isListening]);

  // From memory: the key shows after a miss at this step, or after a while without a press.
  const isFromMemory = exercise.kind === 'keys' && exercise.cue === 'from-memory';
  const [missedStep, setMissedStep] = useState<number | null>(null);
  if (practice.status === 'wrong' && missedStep !== practice.done) {
    setMissedStep(practice.done);
  }
  const isIdle = useIdle(isRunning && isFromMemory ? String(inputs) : null, SHOW_KEY_AFTER);
  const showsCue = !isFromMemory || isIdle || missedStep === practice.done;

  const [offersCount, setOffersCount] = useState(false);
  const isStuck = useIdle(isRunning && canBeTaken ? String(inputs) : null, OFFER_COUNT_AFTER);
  if (canBeTaken && !offersCount && (isStuck || pause || practice.status === 'wrong')) {
    setOffersCount(true);
  }

  // The first key of a Vim solution, until something was done with it.
  const [keysShownAt, setKeysShownAt] = useState<number | null>(null);
  const vimChord = isVim && keysShownAt === inputs ? firstChord(exercise.solution) : null;

  const cue = vimChord
    ? cueChord(keyboard, vimChord)
    : expectedCue(keyboard, exercise, practice);
  const chord = currentChord(exercise, practice);
  const lines = isPassed ? [] : exerciseLines(exercise, chord, computer);

  const onBlur = (event: FocusEvent) => {
    const next = event.relatedTarget;
    const staysInside = next instanceof Node && event.currentTarget.contains(next);
    if (isRunning && !staysInside) {
      setPause(document.hasFocus() ? 'left' : 'window');
    }
  };
  const startAgain = () => {
    restart();
    setMissedStep(null);
    setAttempt(attempt + 1);
    setPause(null);
  };
  const countIt = () => {
    setPause(null);
    sendInput({ type: 'confirm' });
  };

  let message = '';
  if (wrongLayout) {
    message = wrongLayoutWords(layout, fullScreen.isOn, computer);
  } else if (practice.mistake) {
    message = mistakeWords(practice.mistake, {
      computer,
      layout,
      isFullScreen: fullScreen.isOn,
      text: practice.text,
    });
  } else if (isPassed) {
    message = 'Right.';
  }

  // The Vim editor has its own help, as it also answers to F1.
  const isText = exercise.kind === 'text';
  const isEdit = isText && exercise.start !== undefined;
  const isMessageAbove = exercise.kind === 'mouse' || (isText && !isEdit);
  // Gone while paused, to make room for the buttons.
  const messageLine = isListening && !pause && !isVim && !isEdit && (
    <p
      className={styles.message}
      data-above={isMessageAbove || undefined}
      data-status={wrongLayout ? 'wrong' : practice.status}
    >
      {message}
    </p>
  );
  const helps = [
    { button: 'Show a hint', text: isText ? exercise.hint : undefined },
    { button: 'Show the keys', text: isText ? exercise.solution : undefined },
  ].filter(({ text }) => text !== undefined);
  const nextHelp = helps[helpsShown];
  const showNextHelp = () => {
    setHelpsShown(helpsShown + 1);
    focusPractice(areaRef.current);
  };
  const layerNote =
    isListening && cue && cue.layer !== BASE_LAYER
      ? 'The page cannot see the layer key itself, only the key it makes.'
      : null;
  const fullScreenNote = isListening ? fullScreenWords(fullScreen, canBeTaken) : null;

  return (
    <div className={styles.exercise}>
      <div className={styles.columns}>
        <section className={styles.ask} aria-labelledby={askId} onBlur={onBlur}>
          <h2 id={askId} className={styles.title}>
            {exercise.ask}
          </h2>
          {exercise.note && <p className={styles.note}>{exercise.note}</p>}
          {lines.length > 0 && (
            <StepInstruction chord={chord} lines={lines} showsCue={showsCue} />
          )}

          {isMessageAbove && messageLine}
          <div ref={areaRef} className={styles.area} inert={pause !== null}>
            <PracticeArea
              key={attempt}
              exercise={exercise}
              state={practice}
              paused={pause !== null}
              onInput={sendInput}
              onWrongLayout={reportWrongLayout}
              onKeysShown={() => setKeysShownAt(inputs)}
              isListening={isListening}
              held={held}
              heldRef={heldRef}
              labelledBy={askId}
              describedBy={leaveId}
            />
          </div>

          {helps.slice(0, helpsShown).map(({ text }) => (
            <p key={text} className={styles.help}>
              {text}
            </p>
          ))}

          {!isMessageAbove && messageLine}

          {pause && (
            <PauseBar
              reason={pause}
              onContinue={() => setPause(null)}
              onStartAgain={startAgain}
              onCount={canBeTaken ? countIt : null}
              fullScreen={fullScreen}
            />
          )}

          {isRunning && (
            <div className={styles.actions}>
              {offersCount && (
                <>
                  <p>Did the browser or {SYSTEM_NAMES[computer]} take it? Then it worked.</p>
                  <button type="button" className="button-secondary" onClick={countIt}>
                    Count it
                  </button>
                </>
              )}
              {nextHelp && (
                <button type="button" className="button-secondary" onClick={showNextHelp}>
                  {nextHelp.button}
                </button>
              )}
              {isEdit && (
                <button type="button" className="button-secondary" onClick={startAgain}>
                  Start again
                </button>
              )}
            </div>
          )}
          {layerNote && <p className={styles.note}>{layerNote}</p>}
          {fullScreenNote && <p className={styles.note}>{fullScreenNote}</p>}
          <p className="visually-hidden" aria-live="polite">
            {(!pause && message) || (showsCue ? stepSentence(lines) : '')}
          </p>
        </section>
        <div className={styles.read}>{explanation}</div>
      </div>

      <div className={styles.keyboard} data-keyboard-dock="" data-beside-vim={isVim || undefined}>
        {isListening && (
          <p
            id={leaveId}
            className={styles.leave}
            data-leaving={isLeaving || undefined}
            data-hidden={!isRunning || undefined}
          >
            {LEAVE_WORDS}
          </p>
        )}
        {isVim && (
          <button type="button" className="button-quiet" onClick={toggleKeyboard}>
            {isKeyboardShown ? 'Hide keyboard' : 'Show keyboard'}
          </button>
        )}
        {(!isVim || isKeyboardShown) && (
          <KeyboardDrawing
            layer={cue?.layer ?? BASE_LAYER}
            layout={layout}
            cue={showsCue ? cue : null}
            held={held}
            mark={pause ? null : mark}
          />
        )}
      </div>
    </div>
  );
}
