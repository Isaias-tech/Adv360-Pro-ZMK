import type { CSSProperties, ReactNode } from 'react';
import type { VimExercise } from '../../lessons/types.ts';
import styles from './VimPractice.module.css';

interface Props {
  exercise: VimExercise;
  wanted: ReactNode;
  editor: ReactNode;
  isPassed?: boolean;
}

/** Side by side, longer lines than this do not fit in a box. */
const LONGEST_BESIDE = 34;
/** Boxes with more rows than this are too high to be one above the other on a full screen. */
const MOST_ROWS_STACKED = 5;

/** The two boxes. Their height comes from the exercise, so that nothing moves while it loads or is edited. */
export function VimFrame({ exercise, wanted, editor, isPassed = false }: Props) {
  const start = exercise.start.split('\n');
  const expected = exercise.expected.split('\n');
  const rows = Math.max(start.length, expected.length) + 1;
  const longest = Math.max(...[...start, ...expected].map((line) => line.length));
  const isStacked = longest > LONGEST_BESIDE && rows <= MOST_ROWS_STACKED;
  return (
    <div
      className={styles.frame}
      data-stacked={isStacked || undefined}
      style={{ '--rows': rows } as CSSProperties}
    >
      <section className={styles.side}>
        <h3 className={styles.label}>Make it this</h3>
        <div className={styles.wanted}>{wanted}</div>
      </section>
      <section className={styles.side}>
        <h3 className={styles.label}>Your text</h3>
        <div className={styles.editor} data-passed={isPassed || undefined}>
          {editor}
        </div>
      </section>
    </div>
  );
}
