import { useEffect, useRef, useState } from 'react';
import type { Lesson } from '../lessons/types.ts';
import { lessonHref, lessonNumber, lessonsAfter } from './course.ts';
import styles from './FinishPanel.module.css';
import { KeyboardDrawing } from './keyboard/KeyboardDrawing.tsx';
import { useComputer } from './useComputer.ts';

interface Props {
  lesson: Lesson;
  onAgain: () => void;
}

export function FinishPanel({ lesson, onAgain }: Props) {
  const { computer } = useComputer();
  const nextRef = useRef<HTMLAnchorElement>(null);
  const [layer, setLayer] = useState(0);
  const [next, ...others] = lessonsAfter(lesson, computer);

  useEffect(() => nextRef.current?.focus(), []);

  return (
    <div className={styles.finish}>
      <section className={styles.words}>
        <h2 className={styles.title}>
          Lesson {lessonNumber(lesson, computer)} finished
        </h2>
        <p>{lesson.outcome}</p>
        <div className={styles.actions}>
          <a ref={nextRef} className="button" data-first-focus="" href={next ? lessonHref(next) : '#/'}>
            {next ? `Next: ${next.title}` : 'Back to the lessons'}
          </a>
          {others.map((other) => (
            <a key={other.id} className="button-secondary" href={lessonHref(other)}>
              Or: {other.title}
            </a>
          ))}
          <button type="button" className="button-quiet" onClick={onAgain}>
            Practise this lesson again
          </button>
        </div>
      </section>
      <div className={styles.keyboard}>
        <KeyboardDrawing layer={layer} onLayerChange={setLayer} />
      </div>
    </div>
  );
}
