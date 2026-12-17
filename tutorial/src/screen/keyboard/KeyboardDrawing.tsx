import type { CSSProperties, ReactNode } from 'react';
import { BASE_LAYER, findKeys, keyFace, keyForCode, keyboard } from '../../keyboard/index.ts';
import type { ChordCue, KeyData, KeyFace, Layout } from '../../keyboard/index.ts';
import { useComputer } from '../useComputer.ts';
import { Hands } from './Hands.tsx';
import type { FingerUse } from './Hands.tsx';
import styles from './KeyboardDrawing.module.css';
import { LayerList } from './LayerList.tsx';

export interface PressMark {
  code: string;
  result: 'right' | 'wrong';
}

interface Props {
  layer?: number;
  layout?: Layout;
  cue?: ChordCue | null;
  /** `KeyboardEvent.code` of the keys that are down. */
  held?: readonly string[];
  mark?: PressMark | null;
  /** When given, the owner can look at the other layers. */
  onLayerChange?: (layer: number) => void;
}

type Look = 'rest' | 'target' | 'held' | 'right' | 'wrong' | 'never';

/** Firmware bindings the tutorial does not parse, in a few letters. */
const SHORT_LABELS: Record<string, string> = {
  '&macro_ver': 'Ver',
  '&bl BL_TOG': 'Light',
  '&bl BL_INC': 'Light+',
  '&bl BL_DEC': 'Light-',
  '&rgb_ug RGB_TOG': 'RGB',
  '&stp STP_BAT': 'Batt',
};

/** Left half of the case, in key widths; the right half is its mirror image. */
const LEFT_CASE = 'M0 0 H7.2 V3.95 L8.8 4.45 L8 7.85 H0 Z';

function keyStyle({ box }: KeyData): CSSProperties {
  const unit = (value: number) => `calc(var(--u) * ${value})`;
  return {
    left: unit(box.x),
    top: unit(box.y),
    width: unit(box.width),
    height: unit(box.height),
    rotate: `${box.rotation}deg`,
    transformOrigin: `${unit(box.rotationX - box.x)} ${unit(box.rotationY - box.y)}`,
  };
}

function isPlainKey({ action, shiftedLabel, label }: KeyFace): boolean {
  return action.kind === 'key' && (label.length === 1 || shiftedLabel !== null) && !/[←→↑↓]/.test(label);
}

/** The keys a browser code stands for: on this layer, or on the base layer when it has none. */
function positionsOf(code: string, layer: number): number[] {
  const name = keyForCode(code);
  if (!name) {
    return [];
  }
  const onLayer = findKeys(keyboard, name, layer);
  const keys = onLayer.length > 0 ? onLayer : findKeys(keyboard, name, BASE_LAYER);
  return keys.map(({ position }) => position);
}

function Mark({ look }: { look: Look }): ReactNode {
  if (look !== 'right' && look !== 'wrong') {
    return null;
  }
  return (
    <svg className={styles.mark} viewBox="0 0 10 10">
      <path d={look === 'right' ? 'M1.5 5.5 L4 8 L8.5 2' : 'M2 2 L8 8 M8 2 L2 8'} />
    </svg>
  );
}

/** The whole keyboard, at true proportions. Hidden from screen readers: the ask says the same. */
export function KeyboardDrawing({
  layer = BASE_LAYER,
  layout = 'us',
  cue = null,
  held = [],
  mark = null,
  onLayerChange,
}: Props) {
  const { computer } = useComputer();
  const roles = new Map(
    (cue?.cues ?? []).flatMap(({ role, keys }) => keys.map((key) => [key.position, role] as const)),
  );
  const heldPositions = new Set(held.flatMap((code) => positionsOf(code, layer)));
  const markedPositions = new Set(mark ? positionsOf(mark.code, layer) : []);

  const lookOf = (key: KeyData, face: KeyFace): Look => {
    const isHeld = heldPositions.has(key.position);
    const isTarget = roles.has(key.position);
    if (mark && markedPositions.has(key.position) && (isHeld || (!isTarget && mark.result === 'wrong'))) {
      return mark.result;
    }
    if (isHeld) {
      return 'held';
    }
    if (isTarget) {
      return 'target';
    }
    return face.neverPress ? 'never' : 'rest';
  };

  const fingers: FingerUse[] = (cue?.cues ?? []).flatMap(({ role, keys }) =>
    keys.map(({ hand, finger }) => ({ hand, finger, role })),
  );

  return (
    <div className={styles.frame}>
      <div className={styles.board}>
        <svg className={styles.case} viewBox="-0.25 -0.25 18.5 8.35" aria-hidden="true">
          <path d={LEFT_CASE} />
          <path d={LEFT_CASE} transform="matrix(-1 0 0 1 18 0)" />
        </svg>
        <div className={styles.keys} aria-hidden="true">
          {keyboard.keys.map((key) => {
            const face = keyFace(keyboard, key, layer, computer, layout);
            const look = lookOf(key, face);
            const role = roles.get(key.position);
            const raw = face.action.kind === 'other' ? face.action.raw : '';
            const label = face.neverPress ? 'no' : (SHORT_LABELS[raw] ?? face.label);
            return (
              <div
                key={key.position}
                className={styles.key}
                style={keyStyle(key)}
                data-look={look}
                data-position={key.position}
                data-empty={label === '' || undefined}
                data-plain={isPlainKey(face) || undefined}
              >
                <div className={styles.cap}>
                  {face.shiftedLabel && <span className={styles.shifted}>{face.shiftedLabel}</span>}
                  <span className={label.length > 2 ? styles.word : styles.sign}>{label}</span>
                  {look === 'target' && role !== 'press' && (
                    <span className={styles.hold}>{role === 'hold' ? 'hold' : 'once'}</span>
                  )}
                  <Mark look={look} />
                </div>
              </div>
            );
          })}
          <Hands fingers={fingers} />
        </div>
        <LayerList layer={layer} onChange={onLayerChange} />
      </div>
    </div>
  );
}
