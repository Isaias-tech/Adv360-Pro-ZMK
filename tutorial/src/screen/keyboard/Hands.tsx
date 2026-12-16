import type { CSSProperties } from 'react';
import type { Finger, Hand, KeyCue } from '../../keyboard/index.ts';
import { fingerName } from '../words.ts';
import styles from './Hands.module.css';

export interface FingerUse {
  hand: Hand;
  finger: Finger;
  role: KeyCue['role'];
}

/** The left hand from its outer side, in key widths. The right hand is its mirror image. */
const FINGERS: readonly { finger: Finger; x: number; height: number; tilt: number }[] = [
  { finger: 'pinky', x: 0.75, height: 0.95, tilt: 0 },
  { finger: 'ring', x: 1.4, height: 1.3, tilt: 0 },
  { finger: 'middle', x: 2.05, height: 1.45, tilt: 0 },
  { finger: 'index', x: 2.7, height: 1.3, tilt: 0 },
  { finger: 'thumb', x: 3.75, height: 0.95, tilt: 32 },
];

const HAND_VERBS = { hold: 'hold', press: 'tap', toggle: 'once' } as const;

function describe(uses: readonly FingerUse[], isChord: boolean): string {
  const names = uses.map((use) => {
    const name = fingerName(use).replace(' finger', '');
    return isChord ? `${name}: ${HAND_VERBS[use.role]}` : name;
  });
  return [...new Set(names)].join(', ');
}

/** Five bars per hand, where the palms rest. The finger to use rises and fills. */
export function Hands({ fingers }: { fingers: readonly FingerUse[] }) {
  const isChord = fingers.some(({ role }) => role !== 'press');

  return (['left', 'right'] as const).map((hand) => {
    const uses = fingers.filter((use) => use.hand === hand);
    return (
      <div key={hand} className={styles.hand} data-hand={hand}>
        {FINGERS.map(({ finger, x, height, tilt }) => {
          const style = { '--x': x, '--height': height, '--tilt': `${tilt}deg` } as CSSProperties;
          const isUsed = uses.some((use) => use.finger === finger);
          return (
            <div key={finger} className={styles.finger} style={style} data-used={isUsed || undefined} />
          );
        })}
        <p className={styles.name}>{describe(uses, isChord)}</p>
      </div>
    );
  });
}
