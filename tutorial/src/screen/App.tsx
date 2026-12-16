import { useEffect, useState } from 'react';
import { findLesson, lessonStatus } from './course.ts';
import { LessonScreen } from './LessonScreen.tsx';
import { LessonsScreen } from './LessonsScreen.tsx';
import { ComputerContext, useComputerChoice } from './useComputer.ts';
import { useFullScreen } from './useFullScreen.ts';
import { useProgress } from './useProgress.ts';

/** `#/thumbs` gives "thumbs"; anything else gives null, which is the list of lessons. */
function readLessonId(): string | null {
  return /^#\/(.+)$/.exec(window.location.hash)?.[1] ?? null;
}

function useLessonId(): string | null {
  const [lessonId, setLessonId] = useState(readLessonId);

  useEffect(() => {
    const onHashChange = () => {
      setLessonId(readLessonId());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return lessonId;
}

export function App() {
  const computerChoice = useComputerChoice();
  const lesson = findLesson(useLessonId(), computerChoice.computer);
  const progress = useProgress();
  const fullScreen = useFullScreen();

  const isOpen = lesson && lessonStatus(lesson, progress.progress) !== 'locked';
  return (
    <ComputerContext value={computerChoice}>
      {isOpen ? (
        <LessonScreen key={lesson.id} lesson={lesson} progress={progress} fullScreen={fullScreen} />
      ) : (
        <LessonsScreen progress={progress} fullScreen={fullScreen} lockedLesson={lesson ?? null} />
      )}
    </ComputerContext>
  );
}
