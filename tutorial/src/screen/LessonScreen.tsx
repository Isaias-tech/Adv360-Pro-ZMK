import { useEffect, useRef, useState } from 'react';
import { lessonExercises } from '../lessons/types.ts';
import type { Lesson } from '../lessons/types.ts';
import { lessonHref, lessonNumber, lessonStatus, resumeIndex } from './course.ts';
import { ExerciseView } from './ExerciseView.tsx';
import { focusPractice } from './focusPractice.ts';
import { Explanation } from './Explanation.tsx';
import { FinishPanel } from './FinishPanel.tsx';
import { FullScreenButton } from './FullScreenButton.tsx';
import styles from './LessonScreen.module.css';
import { LessonTicks } from './LessonTicks.tsx';
import { CannotSaveNotice } from './Notice.tsx';
import { useComputer } from './useComputer.ts';
import type { FullScreen } from './useFullScreen.ts';
import type { ProgressControl } from './useProgress.ts';
import { LAYOUT_NAMES } from './words.ts';

interface Props {
  lesson: Lesson;
  progress: ProgressControl;
  fullScreen: FullScreen;
}

export function LessonScreen({ lesson, progress, fullScreen }: Props) {
  const { computer } = useComputer();
  const exercises = lessonExercises(lesson);
  const { passedExercises } = progress.progress;
  const [index, setIndex] = useState(() => resumeIndex(lesson, progress.progress));
  const [isAtEnd, setIsAtEnd] = useState(false);
  const exercise = exercises[index];
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    document.title = `${lesson.title} - Advantage 360 Pro tutorial`;
  }, [lesson]);

  const openExercise = useRef(progress.open);
  openExercise.current = progress.open;
  useEffect(() => {
    if (exercise && !isAtEnd) {
      openExercise.current(exercise.id);
    }
  }, [exercise, isAtEnd]);

  if (!exercise) {
    return <p>This lesson has no exercises.</p>;
  }

  const goTo = (next: number) => {
    setIndex(next);
    setIsAtEnd(false);
  };
  const goOn = () => {
    if (index + 1 < exercises.length) {
      goTo(index + 1);
    } else if (lessonStatus(lesson, progress.progress) === 'done') {
      setIsAtEnd(true);
    } else {
      goTo(exercises.findIndex(({ id }) => !(id in passedExercises)));
    }
  };

  return (
    <div className={styles.screen}>
      <a
        className="button skip-link"
        href={lessonHref(lesson)}
        onClick={(event) => {
          event.preventDefault();
          focusPractice(mainRef.current);
        }}
      >
        Go to the exercise
      </a>
      <header className={styles.header}>
        <a className={styles.back} href="#/">
          Lessons
        </a>
        <h1 className={styles.title}>
          <span className={styles.number}>{lessonNumber(lesson, computer)}</span> {lesson.title}
        </h1>
        <LessonTicks
          exercises={exercises}
          passed={passedExercises}
          current={isAtEnd ? null : index}
          onOpen={goTo}
        />
        <p className={styles.layout}>{LAYOUT_NAMES[exercise.layout ?? 'us']}</p>
        <FullScreenButton fullScreen={fullScreen} />
      </header>
      {!progress.canSave && <CannotSaveNotice />}
      <main ref={mainRef} className={styles.main}>
        {isAtEnd ? (
          <FinishPanel lesson={lesson} onAgain={() => goTo(0)} />
        ) : (
          <ExerciseView
            key={exercise.id}
            exercise={exercise}
            explanation={<Explanation lesson={lesson} exercise={exercise} />}
            fullScreen={fullScreen}
            onPassed={(passedBy) => progress.pass(lesson, exercise.id, passedBy)}
            onNext={goOn}
          />
        )}
      </main>
    </div>
  );
}
