import type { Chord } from '../keyboard/index.ts';
import styles from './StepInstruction.module.css';
import { useComputer } from './useComputer.ts';
import { chordName } from './words.ts';
import type { StepLine } from './words.ts';

interface Props {
  /** Null where keys are held for the mouse. */
  chord: Chord | null;
  lines: readonly StepLine[];
  showsCue: boolean;
}

/** The key to press now: which finger and where, or only its name when it is from memory. */
export function StepInstruction({ chord, lines, showsCue }: Props) {
  const { computer } = useComputer();
  const isHidden = chord !== null && !showsCue;
  const shown = isHidden
    ? [
        {
          verb: 'From memory',
          name: chordName(chord, computer),
          where: 'It lights up if you miss or wait.',
        },
      ]
    : lines;
  return (
    <div className={styles.step}>
      {shown.map(({ verb, name, where }) => (
        <p key={`${verb} ${name}`} className={styles.line}>
          <span className={styles.quiet}>{verb}</span>
          <kbd>{name}</kbd>
          <span className={styles.quiet}>{where}</span>
        </p>
      ))}
    </div>
  );
}
