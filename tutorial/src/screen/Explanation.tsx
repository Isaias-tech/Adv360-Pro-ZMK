import { keyName } from '../keyboard/index.ts';
import type { Exercise, Inline, Lesson } from '../lessons/types.ts';
import { findLesson, lessonHref } from './course.ts';
import styles from './Explanation.module.css';
import { useComputer } from './useComputer.ts';

function InlineText({ part }: { part: Inline }) {
  const { computer } = useComputer();
  if (typeof part === 'string') {
    return part;
  }
  return 'key' in part ? <kbd>{keyName(part.key, computer)}</kbd> : <code>{part.code}</code>;
}

/** Vim: the keys of the chapter, and the chapters it builds on. */
function ChapterKeys({ lesson }: { lesson: Lesson }) {
  const { computer } = useComputer();
  const chapters = (lesson.usesChapters ?? []).flatMap((id) => findLesson(id, computer) ?? []);
  return (
    <>
      {lesson.keyTable && (
        <table className={styles.keys}>
          <caption>Keys of this chapter</caption>
          <tbody>
            {lesson.keyTable.map(({ keys, meaning }) => (
              <tr key={keys}>
                <th scope="row">
                  <code>{keys}</code>
                </th>
                <td>{meaning}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {chapters.length > 0 && (
        <p>
          Uses what you learnt in:{' '}
          {chapters.map((chapter) => (
            <a key={chapter.id} className={styles.chapter} href={lessonHref(chapter)}>
              {chapter.title}
            </a>
          ))}
        </p>
      )}
    </>
  );
}

/** What to read for this exercise: the part of the lesson it belongs to. */
export function Explanation({ lesson, exercise }: { lesson: Lesson; exercise: Exercise }) {
  const part = lesson.parts.find(({ exercises }) => exercises.includes(exercise));
  if (!part) {
    return null;
  }
  return (
    <section className={styles.explanation} aria-labelledby="explanation">
      <h2 id="explanation" className={styles.heading}>
        {part.heading}
      </h2>
      {part.text.map((paragraph, index) => (
        <p key={index}>
          {paragraph.map((inline, place) => (
            <InlineText key={place} part={inline} />
          ))}
        </p>
      ))}
      <ChapterKeys lesson={lesson} />
    </section>
  );
}
