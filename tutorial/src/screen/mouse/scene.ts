import type { Computer } from '../../computer/computer.ts';
import { keyName } from '../../keyboard/index.ts';
import type { MouseExercise } from '../../lessons/types.ts';

export interface Point {
  x: number;
  y: number;
}

export type ShapeKind = 'circle' | 'square' | 'card';

export interface Shape extends Point {
  id: string;
  kind: ShapeKind;
}

export interface Scene {
  view: Point & { zoom: number };
  shapes: Shape[];
  /** Ids of shapes, or of a part of the card. */
  selected: string[];
}

/** What is under the pointer. A part belongs to the card. */
export interface Target {
  shape: string;
  part: string | null;
}

/** The scene after an action. With a notice the action had nothing to work on, so it does not count. */
export interface Outcome {
  scene: Scene;
  notice: string | null;
}

/** What the keys held do to the mouse, as in a design program. */
export interface Meaning {
  pans: boolean;
  copies: boolean;
  isShift: boolean;
  /** Ctrl in Windows, Cmd on a Mac: a click reaches inside and the wheel zooms. */
  isCtrlOrCmd: boolean;
}

/** The part of the world that is in sight at the start. */
export const SCENE_SIZE = { width: 640, height: 230 };

const ZOOM_STEP = 1.15;
const SMALLEST_ZOOM = 0.4;
const LARGEST_ZOOM = 4;
const SCROLL_STEP = 40;

const SHAPES: Shape[] = [
  { id: 'circle', kind: 'circle', x: 40, y: 55 },
  { id: 'square', kind: 'square', x: 210, y: 55 },
  { id: 'card', kind: 'card', x: 390, y: 15 },
];

export function startScene({ action, held }: Pick<MouseExercise, 'action' | 'held'>): Scene {
  const isShift = held.includes('LSHFT') || held.includes('SHIFT');
  return {
    view: { x: 0, y: 0, zoom: 1 },
    shapes: SHAPES,
    // Adding to a selection needs one to add to.
    selected: action === 'click' && isShift ? ['circle'] : [],
  };
}

export function meaningOf(held: readonly string[], computer: Computer): Meaning {
  const has = (...codes: string[]) => codes.some((code) => held.includes(code));
  return {
    pans: has('Space'),
    copies: has('AltLeft', 'AltRight'),
    isShift: has('ShiftLeft', 'ShiftRight'),
    isCtrlOrCmd:
      computer === 'mac' ? has('MetaLeft', 'MetaRight') : has('ControlLeft', 'ControlRight'),
  };
}

/** What the keys that are down do now, for the line under the canvas. */
export function heldWords(
  { pans, copies, isShift, isCtrlOrCmd }: Meaning,
  computer: Computer,
): string {
  const alt = keyName('LALT', computer);
  if (pans) {
    return 'Space is down: a drag moves the view.';
  }
  if (copies && isShift) {
    return `${alt} and Shift are down: a drag leaves a copy, in a straight line.`;
  }
  if (copies) {
    return `${alt} is down: a drag leaves a copy.`;
  }
  if (isShift) {
    return 'Shift is down: a click adds, a drag stays straight.';
  }
  if (isCtrlOrCmd) {
    const name = keyName(computer === 'mac' ? 'LGUI' : 'LCTRL', computer);
    return `${name} is down: a click reaches inside, the wheel zooms.`;
  }
  return 'No key is down: a click selects, a drag moves.';
}

export function click(scene: Scene, target: Target | null, meaning: Meaning): Outcome {
  if (meaning.pans) {
    return { scene, notice: null };
  }
  if (!target) {
    return { scene, notice: 'Nothing is there. Click a shape.' };
  }
  if (meaning.isCtrlOrCmd) {
    return target.part
      ? { scene: { ...scene, selected: [target.part] }, notice: null }
      : { scene, notice: 'Nothing is inside that. Click the button or the picture in the card.' };
  }
  if (meaning.isShift) {
    return scene.selected.includes(target.shape)
      ? { scene, notice: 'That one is already selected. Click another shape to add it.' }
      : { scene: { ...scene, selected: [...scene.selected, target.shape] }, notice: null };
  }
  return { scene: { ...scene, selected: [target.shape] }, notice: null };
}

function straight({ x, y }: Point): Point {
  return Math.abs(x) >= Math.abs(y) ? { x, y: 0 } : { x: 0, y };
}

/** `by` is the way the pointer went, in units of the scene before the zoom. */
export function drag(scene: Scene, target: Target | null, by: Point, meaning: Meaning): Outcome {
  const { view, shapes } = scene;
  if (meaning.pans) {
    return { scene: { ...scene, view: { ...view, x: view.x + by.x, y: view.y + by.y } }, notice: null };
  }
  const original = shapes.find(({ id }) => id === target?.shape);
  if (!original) {
    const needsShape = meaning.copies || meaning.isShift;
    return { scene, notice: needsShape ? 'Nothing is there. Start the drag on a shape.' : null };
  }

  const way = meaning.isShift ? straight(by) : by;
  const moved = { ...original, x: original.x + way.x / view.zoom, y: original.y + way.y / view.zoom };
  if (meaning.copies) {
    const copy = { ...moved, id: `${original.id}-copy-${shapes.length}` };
    return { scene: { ...scene, shapes: [...shapes, copy], selected: [copy.id] }, notice: null };
  }
  return {
    scene: {
      ...scene,
      shapes: shapes.map((shape) => (shape === original ? moved : shape)),
      selected: [original.id],
    },
    notice: null,
  };
}

/** With Ctrl, or Cmd on a Mac, it zooms and keeps what is under the pointer there; without, it scrolls. */
export function wheel(scene: Scene, at: Point, deltaY: number, { isCtrlOrCmd }: Meaning): Scene {
  const { view } = scene;
  if (!isCtrlOrCmd) {
    return { ...scene, view: { ...view, y: view.y - Math.sign(deltaY) * SCROLL_STEP } };
  }
  const wanted = deltaY < 0 ? view.zoom * ZOOM_STEP : view.zoom / ZOOM_STEP;
  const zoom = Math.min(LARGEST_ZOOM, Math.max(SMALLEST_ZOOM, wanted));
  const growth = zoom / view.zoom;
  return {
    ...scene,
    view: { zoom, x: at.x - (at.x - view.x) * growth, y: at.y - (at.y - view.y) * growth },
  };
}
