/** `page`: the page saw the keys or the text. `self`: the owner confirmed it. */
export type PassedBy = 'page' | 'self';

/** Only grows, so two tabs never undo each other's work. */
export interface Progress {
  /** By exercise id. */
  passedExercises: Readonly<Record<string, PassedBy>>;
  finishedLessons: readonly string[];
  /** The exercise opened last, to continue there. */
  lastExercise: string | null;
}

export const EMPTY_PROGRESS: Progress = {
  passedExercises: {},
  finishedLessons: [],
  lastExercise: null,
};

export const PROGRESS_KEY = 'advantage-360-tutorial';
export const UNREADABLE_KEY = 'advantage-360-tutorial-unreadable';

/** Raise it when the saved form changes; older and newer forms are then set aside. */
const VERSION = 1;

export type LoadResult =
  | { status: 'empty' | 'ok'; progress: Progress }
  /** The old data was moved to the key `keptUnder`. */
  | { status: 'unreadable'; progress: Progress; keptUnder: string }
  /** The browser refuses its storage: nothing can be loaded or saved. */
  | { status: 'unavailable'; progress: Progress };

export interface SaveResult {
  saved: boolean;
  /** What was given, with what another tab had saved. */
  progress: Progress;
}

/** The part of `localStorage` that is used. */
export type ProgressStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export interface ProgressStore {
  load(): LoadResult;
  save(progress: Progress): SaveResult;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isPassedBy(value: unknown): value is PassedBy {
  return value === 'page' || value === 'self';
}

function isPassedExercises(value: unknown): value is Record<string, PassedBy> {
  return isRecord(value) && Object.values(value).every(isPassedBy);
}

function isTextList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

/** Null for anything this version did not write. */
function parseProgress(stored: string): Progress | null {
  let value: unknown;
  try {
    value = JSON.parse(stored);
  } catch {
    return null;
  }
  if (!isRecord(value) || value.version !== VERSION) {
    return null;
  }
  const { passedExercises, finishedLessons, lastExercise } = value;
  const isValid =
    isPassedExercises(passedExercises) &&
    isTextList(finishedLessons) &&
    (lastExercise === null || typeof lastExercise === 'string');
  return isValid ? { passedExercises, finishedLessons, lastExercise } : null;
}

/** Adds `added` to `progress`. An exercise the page has seen stays so after a confirmation. */
export function mergeProgress(progress: Progress, added: Progress): Progress {
  const passedExercises = { ...progress.passedExercises };
  for (const [id, passedBy] of Object.entries(added.passedExercises)) {
    if (passedExercises[id] !== 'page') {
      passedExercises[id] = passedBy;
    }
  }
  return {
    passedExercises,
    finishedLessons: [...new Set([...progress.finishedLessons, ...added.finishedLessons])],
    lastExercise: added.lastExercise ?? progress.lastExercise,
  };
}

export function createProgressStore(storage: ProgressStorage): ProgressStore {
  /** Throws when the browser refuses the storage. */
  function read(): LoadResult {
    const stored = storage.getItem(PROGRESS_KEY);
    if (stored === null) {
      return { status: 'empty', progress: EMPTY_PROGRESS };
    }
    const progress = parseProgress(stored);
    if (progress) {
      return { status: 'ok', progress };
    }
    storage.setItem(UNREADABLE_KEY, stored);
    storage.removeItem(PROGRESS_KEY);
    return { status: 'unreadable', progress: EMPTY_PROGRESS, keptUnder: UNREADABLE_KEY };
  }

  return {
    load() {
      try {
        return read();
      } catch {
        return { status: 'unavailable', progress: EMPTY_PROGRESS };
      }
    },

    save(progress) {
      try {
        const merged = mergeProgress(read().progress, progress);
        storage.setItem(PROGRESS_KEY, JSON.stringify({ version: VERSION, ...merged }));
        return { saved: true, progress: merged };
      } catch {
        return { saved: false, progress };
      }
    },
  };
}
