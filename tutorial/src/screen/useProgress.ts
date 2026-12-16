import { useCallback, useMemo, useState } from 'react';
import { lessonVersions } from '../lessons/index.ts';
import type { Lesson } from '../lessons/types.ts';
import { passExercise } from '../practice/index.ts';
import { createProgressStore } from '../progress/progress.ts';
import type { PassedBy, Progress, ProgressStorage } from '../progress/progress.ts';

/** Reading `window.localStorage` throws when site data is blocked: ask for it at each use. */
export const browserStorage: ProgressStorage = {
  getItem: (key) => window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value),
  removeItem: (key) => window.localStorage.removeItem(key),
};

export interface ProgressControl {
  progress: Progress;
  /** Where data that could not be read is kept; null when there is none, or once dismissed. */
  unreadableKey: string | null;
  dismissUnreadable: () => void;
  canSave: boolean;
  pass: (lesson: Lesson, exerciseId: string, passedBy: PassedBy) => void;
  open: (exerciseId: string) => void;
}

export function useProgress(): ProgressControl {
  const store = useMemo(() => createProgressStore(browserStorage), []);
  const [loaded] = useState(() => store.load());
  const [progress, setProgress] = useState(loaded.progress);
  const [canSave, setCanSave] = useState(loaded.status !== 'unavailable');
  const [unreadableKey, setUnreadableKey] = useState(
    loaded.status === 'unreadable' ? loaded.keptUnder : null,
  );

  const save = useCallback(
    (next: Progress) => {
      const result = store.save(next);
      setProgress(result.progress);
      setCanSave(result.saved);
    },
    [store],
  );

  return {
    progress,
    unreadableKey,
    dismissUnreadable: () => setUnreadableKey(null),
    canSave,
    pass: (lesson, exerciseId, passedBy) =>
      save(passExercise(progress, lessonVersions(lesson.id), exerciseId, passedBy)),
    open: (exerciseId) => save({ ...progress, lastExercise: exerciseId }),
  };
}
