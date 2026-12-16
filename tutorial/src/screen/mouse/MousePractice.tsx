import { useEffect, useEffectEvent, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, RefObject } from 'react';
import type { MouseExercise } from '../../lessons/types.ts';
import type { PracticeProps } from '../practice/props.ts';
import { reallyDown } from '../useHeldKeys.ts';
import { SCENE_SIZE, click, drag, meaningOf, startScene, wheel } from './scene.ts';
import type { Meaning, Outcome, Point, Scene, Target } from './scene.ts';
import { Shapes } from './Shapes.tsx';
import styles from './MousePractice.module.css';

export interface MousePracticeProps extends PracticeProps<MouseExercise> {
  held: readonly string[];
  heldRef: RefObject<readonly string[]>;
  /** The ids of the ask, and of the text that says how to leave. */
  labelledBy: string;
  describedBy: string;
}

/** A pointer that moves less than this was a click. */
const CLICK_SLACK = 4;
/** The wheel has no end of its own: it ends when it has been still for this long. */
const WHEEL_END = 200;

interface Gesture {
  target: Target | null;
  from: Point;
  to: Point;
  isDrag: boolean;
  /** Down since the start. A key let go on the way does not come back. */
  held: readonly string[];
}

function targetOf(element: EventTarget | null): Target | null {
  if (!(element instanceof Element)) {
    return null;
  }
  const shape = element.closest<SVGElement>('[data-shape]')?.dataset.shape;
  const part = element.closest<SVGElement>('[data-part]')?.dataset.part ?? null;
  return shape ? { shape, part } : null;
}

function heldWords({ pans, copies, isShift, isCtrl }: Meaning): string {
  if (pans) {
    return 'Space is down: a drag moves the view.';
  }
  if (copies && isShift) {
    return 'Alt and Shift are down: a drag leaves a copy, in a straight line.';
  }
  if (copies) {
    return 'Alt is down: a drag leaves a copy.';
  }
  if (isShift) {
    return 'Shift is down: a click adds, a drag stays straight.';
  }
  if (isCtrl) {
    return 'Ctrl is down: a click reaches inside, the wheel zooms.';
  }
  return 'No key is down: a click selects, a drag moves.';
}

function cursorFor({ pans, copies, isCtrl }: Meaning): string {
  if (pans) {
    return 'grab';
  }
  if (copies) {
    return 'copy';
  }
  return isCtrl ? 'pointer' : 'default';
}

/** A small canvas that answers to the mouse and the held keys as a design program does. */
export function MousePractice(props: MousePracticeProps) {
  return <Canvas key={props.exercise.id} {...props} />;
}

function Canvas(props: MousePracticeProps) {
  const { exercise, state, paused, onInput, held, heldRef, labelledBy, describedBy } = props;
  const [scene, setScene] = useState<Scene>(() => startScene(exercise));
  const [gesture, setGesture] = useState<Gesture | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const area = useRef<HTMLDivElement>(null);
  const drawing = useRef<SVGSVGElement>(null);
  const wheelHeld = useRef<readonly string[] | null>(null);
  const wheelTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const isListening = !paused && state.status !== 'passed';

  /** A point of the window, in units of the scene. */
  const toScene = ({ clientX, clientY }: { clientX: number; clientY: number }): Point => {
    const matrix = drawing.current?.getScreenCTM();
    return matrix
      ? { x: (clientX - matrix.e) / matrix.a, y: (clientY - matrix.f) / matrix.d }
      : { x: 0, y: 0 };
  };

  const outcomeOf = ({ target, from, to, isDrag, held: kept }: Gesture): Outcome => {
    const meaning = meaningOf(kept);
    return isDrag
      ? drag(scene, target, { x: to.x - from.x, y: to.y - from.y }, meaning)
      : click(scene, target, meaning);
  };

  // After a mistake the shapes go back, so that each try starts from the same place.
  const [answeredMistake, setAnsweredMistake] = useState(state.mistake);
  if (state.mistake !== answeredMistake) {
    setAnsweredMistake(state.mistake);
    if (state.mistake) {
      setScene(startScene(exercise));
    }
  }

  useEffect(() => {
    if (paused) {
      setGesture(null);
    } else {
      area.current?.focus({ preventScroll: true });
    }
  }, [paused]);

  // Space would scroll the page, and a lone Alt would move the focus to Chrome's menu.
  useEffect(() => {
    if (!isListening) {
      return;
    }
    const keepForCanvas = (event: KeyboardEvent) => {
      const isOurs = event.target === document.body || area.current?.contains(event.target as Node);
      if (isOurs && (event.code === 'Space' || event.key === 'Alt')) {
        event.preventDefault();
      }
    };
    window.addEventListener('keydown', keepForCanvas);
    window.addEventListener('keyup', keepForCanvas);
    return () => {
      window.removeEventListener('keydown', keepForCanvas);
      window.removeEventListener('keyup', keepForCanvas);
    };
  }, [isListening]);

  const endWheel = useEffectEvent(() => {
    const down = wheelHeld.current ?? [];
    wheelHeld.current = null;
    if (isListening) {
      onInput({ type: 'mouse', action: 'wheel', held: down });
    }
  });

  const onWheel = useEffectEvent((event: WheelEvent) => {
    if (exercise.action !== 'wheel' && !event.ctrlKey) {
      return;
    }
    event.preventDefault();
    if (!isListening) {
      return;
    }
    const down = reallyDown(heldRef.current, event);
    setNotice(null);
    wheelHeld.current = wheelHeld.current?.filter((code) => down.includes(code)) ?? down;
    setScene((current) => wheel(current, toScene(event), event.deltaY, meaningOf(down)));
    clearTimeout(wheelTimer.current);
    wheelTimer.current = setTimeout(() => endWheel(), WHEEL_END);
  });

  // React listens to the wheel passively, and then Ctrl would zoom the whole page.
  useEffect(() => {
    const element = area.current!;
    const listen = (event: WheelEvent) => onWheel(event);
    element.addEventListener('wheel', listen, { passive: false });
    return () => {
      element.removeEventListener('wheel', listen);
      clearTimeout(wheelTimer.current);
    };
  }, []);

  const startGesture = (event: ReactPointerEvent) => {
    if (event.button !== 0 || !isListening) {
      return;
    }
    area.current?.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    const from = toScene(event);
    setNotice(null);
    setGesture({
      target: targetOf(event.target),
      from,
      to: from,
      isDrag: false,
      held: reallyDown(heldRef.current, event),
    });
  };

  const continued = (current: Gesture, event: ReactPointerEvent): Gesture => {
    const to = toScene(event);
    const distance = Math.hypot(to.x - current.from.x, to.y - current.from.y);
    const down = reallyDown(heldRef.current, event);
    return {
      ...current,
      to,
      isDrag: current.isDrag || distance > CLICK_SLACK,
      held: current.held.filter((code) => down.includes(code)),
    };
  };

  const endGesture = (event: ReactPointerEvent) => {
    if (!gesture) {
      return;
    }
    const ended = continued(gesture, event);
    const outcome = outcomeOf(ended);
    setGesture(null);
    setScene(outcome.scene);
    setNotice(outcome.notice);
    if (!outcome.notice) {
      onInput({ type: 'mouse', action: ended.isDrag ? 'drag' : 'click', held: ended.held });
    }
  };

  const meaning = meaningOf(gesture?.held ?? held);
  const shown = gesture?.isDrag ? outcomeOf(gesture).scene : scene;

  return (
    <div>
      <div
        ref={area}
        className={styles.canvas}
        role="application"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        tabIndex={0}
        data-passed={state.status === 'passed' || undefined}
        data-dragging={gesture?.isDrag || undefined}
        style={{ cursor: gesture && meaning.pans ? 'grabbing' : cursorFor(meaning) }}
        onPointerDown={startGesture}
        onPointerMove={(event) => setGesture((current) => current && continued(current, event))}
        onPointerUp={endGesture}
        onPointerCancel={() => setGesture(null)}
      >
        <svg
          ref={drawing}
          className={styles.drawing}
          viewBox={`0 0 ${SCENE_SIZE.width} ${SCENE_SIZE.height}`}
          aria-hidden
        >
          <Shapes scene={shown} />
        </svg>
        <p className={styles.state} aria-hidden>
          {notice ? <span className={styles.notice}>{notice}</span> : <span>{heldWords(meaning)}</span>}
          <span>{Math.round(shown.view.zoom * 100)}%</span>
        </p>
      </div>
      <p className="visually-hidden" role="status">
        {notice}
      </p>
    </div>
  );
}
