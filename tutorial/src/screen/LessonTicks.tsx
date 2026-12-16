import type { Exercise } from '../lessons/types.ts';
import type { PassedBy } from '../progress/progress.ts';
import styles from './LessonTicks.module.css';

/** With more than this, single bars get too narrow to hit. */
const MOST_TICKS = 30;

interface Props {
  exercises: readonly Exercise[];
  passed: Readonly<Record<string, PassedBy>>;
  /** The index of the exercise on the screen; null at the end of the lesson. */
  current: number | null;
  onOpen: (index: number) => void;
}

/** One bar per exercise. A passed one can be opened again, and so can the first that is left. */
export function LessonTicks({ exercises, passed, current, onOpen }: Props) {
  const passedCount = exercises.filter(({ id }) => id in passed).length;
  const firstLeft = exercises.findIndex(({ id }) => !(id in passed));
  const position = current === null ? `${passedCount} done` : `${current + 1} of ${exercises.length}`;

  if (exercises.length > MOST_TICKS) {
    return (
      <div className={styles.progress}>
        <progress className={styles.bar} max={exercises.length} value={passedCount} aria-label="Exercises done" />
        <span>{position}</span>
      </div>
    );
  }

  return (
    <nav className={styles.progress} aria-label="Exercises">
      <ol className={styles.ticks}>
        {exercises.map(({ id }, index) => {
          const passedBy = passed[id];
          const isCurrent = index === current;
          const words = passedBy === 'self' ? 'done, checked by you' : passedBy ? 'done' : 'not done';
          const mark = (
            <span
              className={styles.tick}
              data-done={passedBy}
              data-current={isCurrent || undefined}
            />
          );
          const name = `Exercise ${index + 1}, ${words}`;
          return (
            <li key={id}>
              {passedBy || index === firstLeft ? (
                <button
                  type="button"
                  className={styles.hit}
                  aria-label={name}
                  aria-current={isCurrent ? 'step' : undefined}
                  title={name}
                  onClick={() => onOpen(index)}
                >
                  {mark}
                </button>
              ) : (
                <span className={styles.hit} role="img" aria-label={name}>
                  {mark}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <span>{position}</span>
    </nav>
  );
}
