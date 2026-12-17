import { firstDifference, normalizeText } from '../../practice/index.ts';
import styles from './TextPractice.module.css';

interface Props {
  expected: string;
  /** What is typed so far; null when the text is changed rather than typed. */
  typed: string | null;
  isWrong: boolean;
}

/** Shows the spaces and line ends, which cannot be seen otherwise. */
function withSigns(characters: string): string {
  return characters.replaceAll(' ', '·').replaceAll('\n', '↵\n');
}

/** The text to make, marked as far as it is typed: right, wrong, next, still to come. */
export function WantedText({ expected, typed, isWrong }: Props) {
  if (typed === null) {
    return <p className={styles.wanted}>{expected}</p>;
  }
  const wanted = normalizeText(expected);
  const rightUntil = isWrong ? (firstDifference(typed, wanted) ?? 0) : typed.length;
  const wrongUntil = isWrong ? Math.max(typed.length, rightUntil + 1) : rightUntil;
  const next = isWrong ? '' : wanted.slice(rightUntil, rightUntil + 1);

  return (
    <p className={styles.wanted} data-typed="">
      <span className={styles.right}>{wanted.slice(0, rightUntil)}</span>
      <span className={styles.wrong}>{withSigns(wanted.slice(rightUntil, wrongUntil))}</span>
      <span className={styles.next}>{next === '\n' ? withSigns(next) : next}</span>
      {wanted.slice(wrongUntil + next.length)}
    </p>
  );
}
