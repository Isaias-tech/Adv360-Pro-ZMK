import { useEffect, useRef, useState } from 'react';
import type { Computer } from '../computer/computer.ts';
import { lessonsFor } from '../lessons/index.ts';
import { lessonExercises } from '../lessons/types.ts';
import type { Lesson, Track } from '../lessons/types.ts';
import type { Progress } from '../progress/progress.ts';
import {
  findLesson,
  lessonHref,
  lessonNumber,
  lessonStatus,
  nextLesson,
  passedCount,
  resumeIndex,
} from './course.ts';
import { ComputerSwitch } from './ComputerSwitch.tsx';
import { FullScreenButton } from './FullScreenButton.tsx';
import { LessonKeys } from './LessonKeys.tsx';
import styles from './LessonsScreen.module.css';
import { CannotSaveNotice, Notice } from './Notice.tsx';
import { useComputer } from './useComputer.ts';
import type { FullScreen } from './useFullScreen.ts';
import type { ProgressControl } from './useProgress.ts';

interface Props {
  progress: ProgressControl;
  fullScreen: FullScreen;
  /** The lesson of the address, when it is not open yet. */
  lockedLesson: Lesson | null;
}

const TRACK_TITLES: Record<Track, string> = {
  main: 'The keyboard',
  vim: 'Vim',
  writing: 'Writing',
};

function continueWords(lesson: Lesson, progress: Progress, computer: Computer): string {
  const index = resumeIndex(lesson, progress);
  const isNew = passedCount(lesson, progress) === 0;
  return isNew
    ? `Start lesson ${lessonNumber(lesson, computer)}: ${lesson.title}`
    : `Continue: ${lesson.title}, exercise ${index + 1} of ${lessonExercises(lesson).length}`;
}

interface RowProps {
  lesson: Lesson;
  progress: Progress;
  onLookAt: (lesson: Lesson) => void;
}

function LessonRow({ lesson, progress, onLookAt }: RowProps) {
  const { computer } = useComputer();
  const status = lessonStatus(lesson, progress);
  const total = lessonExercises(lesson).length;
  const needed = findLesson(lesson.needs, computer);
  const details = {
    done: 'Done',
    open: `${passedCount(lesson, progress)} of ${total}`,
    locked: `Locked: finish ${needed?.title ?? 'the lesson before'} first`,
  }[status];

  const content = (
    <>
      <span className={styles.number}>
        {status === 'done' ? (
          <svg className={styles.check} viewBox="0 0 10 10" aria-hidden="true">
            <path d="M1.5 5.5 L4 8 L8.5 2" />
          </svg>
        ) : (
          lessonNumber(lesson, computer)
        )}
      </span>
      <span className={styles.name}>{lesson.title}</span>
      <span className={styles.details}>{details}</span>
    </>
  );

  return (
    <li onPointerEnter={() => onLookAt(lesson)} onFocus={() => onLookAt(lesson)}>
      {status === 'locked' ? (
        <div className={styles.row} data-status={status}>
          {content}
        </div>
      ) : (
        <a className={styles.row} data-status={status} href={lessonHref(lesson)}>
          {content}
        </a>
      )}
    </li>
  );
}

export function LessonsScreen({ progress, fullScreen, lockedLesson }: Props) {
  const { computer } = useComputer();
  const lessons = lessonsFor(computer);
  const next = nextLesson(progress.progress, computer);
  const isFirstVisit = Object.keys(progress.progress.passedExercises).length === 0;
  // The id and not the lesson, so that the drawing follows a change of computer.
  const [lookedAtId, setLookedAtId] = useState((next ?? lessons[0]!).id);
  const lookedAt = findLesson(lookedAtId, computer);
  const continueRef = useRef<HTMLAnchorElement>(null);
  const needed = findLesson(lockedLesson?.needs ?? null, computer);

  useEffect(() => {
    document.title = 'Advantage 360 Pro tutorial';
    continueRef.current?.focus();
  }, []);

  const tracks = (['main', 'vim', 'writing'] as const)
    .map((track) => ({ track, rows: lessons.filter((lesson) => lesson.track === track) }))
    .filter(({ rows }) => rows.length > 0);

  return (
    <div className={styles.screen}>
      <header className={styles.header}>
        <ComputerSwitch />
        <FullScreenButton fullScreen={fullScreen} />
      </header>
      <main className={styles.main}>
        <div className={styles.start}>
          <h1 className={styles.title}>Advantage 360 Pro tutorial</h1>
          {isFirstVisit && (
            <p className={styles.intro}>
              This page asks for a key and waits until you press it on the keyboard. Each lesson
              opens the next one. Your progress is saved in this browser.
            </p>
          )}
          {next ? (
            <a ref={continueRef} className="button" href={lessonHref(next)}>
              {continueWords(next, progress.progress, computer)}
            </a>
          ) : (
            <p className={styles.intro}>
              You have finished every lesson. Open any of them to practise again.
            </p>
          )}
          {lookedAt && <LessonKeys lesson={lookedAt} />}
        </div>

        <div>
          {progress.unreadableKey && (
            <Notice>
              <p>
                Your saved progress could not be read, so the tutorial starts from lesson 1. The old
                data is kept in this browser under <code>{progress.unreadableKey}</code>.
              </p>
              <button
                type="button"
                className="button-secondary"
                onClick={progress.dismissUnreadable}
              >
                Dismiss
              </button>
            </Notice>
          )}
          {!progress.canSave && <CannotSaveNotice />}
          {lockedLesson && needed && (
            <Notice>
              <p>
                {lockedLesson.title} is locked. Finish {needed.title} first.
              </p>
            </Notice>
          )}
          <div className={styles.tracks}>
            {tracks.map(({ track, rows }) => (
              <section key={track} data-track={track} aria-labelledby={`track-${track}`}>
                <h2 id={`track-${track}`} className={styles.trackTitle}>
                  {TRACK_TITLES[track]}
                </h2>
                <ol>
                  {rows.map((lesson) => (
                    <LessonRow
                      key={lesson.id}
                      lesson={lesson}
                      progress={progress.progress}
                      onLookAt={({ id }) => setLookedAtId(id)}
                    />
                  ))}
                </ol>
              </section>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
