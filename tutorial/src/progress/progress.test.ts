import { describe, expect, test } from 'vitest';
import { EMPTY_PROGRESS, PROGRESS_KEY, UNREADABLE_KEY, createProgressStore } from './progress.ts';
import type { Progress } from './progress.ts';

function memoryStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
  };
}

const refuse = () => {
  throw new Error('refused');
};

const some: Progress = { passedExercises: { a1: 'self' }, finishedLessons: ['a'], lastExercise: 'a1' };

describe('progress store', () => {
  test('starts empty', () => {
    expect(createProgressStore(memoryStorage()).load()).toEqual({
      status: 'empty',
      progress: EMPTY_PROGRESS,
    });
  });

  test('gives back what was saved after a reload', () => {
    const storage = memoryStorage();
    expect(createProgressStore(storage).save(some)).toEqual({ saved: true, progress: some });
    expect(createProgressStore(storage).load()).toEqual({ status: 'ok', progress: some });
  });

  test('loads a record saved before there was a choice of computer', () => {
    const stored =
      '{"version":1,"passedExercises":{"find-win":"self","ctrl-right":"page"},' +
      '"finishedLessons":["columns","thumbs"],"lastExercise":"ctrl-left"}';
    expect(createProgressStore(memoryStorage({ [PROGRESS_KEY]: stored })).load()).toEqual({
      status: 'ok',
      progress: {
        passedExercises: { 'find-win': 'self', 'ctrl-right': 'page' },
        finishedLessons: ['columns', 'thumbs'],
        lastExercise: 'ctrl-left',
      },
    });
  });

  test('adds to what another tab saved', () => {
    const storage = memoryStorage();
    createProgressStore(storage).save({
      passedExercises: { b1: 'page', a1: 'page' },
      finishedLessons: ['b', 'a'],
      lastExercise: 'b1',
    });
    const merged = {
      passedExercises: { b1: 'page', a1: 'page' },
      finishedLessons: ['b', 'a'],
      lastExercise: 'a1',
    };
    expect(createProgressStore(storage).save(some).progress).toEqual(merged);
    expect(createProgressStore(storage).load().progress).toEqual(merged);
  });

  test('keeps the last exercise already stored when there is no new one', () => {
    const storage = memoryStorage();
    createProgressStore(storage).save(some);
    expect(createProgressStore(storage).save(EMPTY_PROGRESS).progress).toEqual(some);
  });

  test.each([
    'not json',
    'null',
    '[]',
    '{}',
    '{"version":2,"passedExercises":{},"finishedLessons":[],"lastExercise":null}',
    '{"version":1,"passedExercises":{"a1":"yes"},"finishedLessons":[],"lastExercise":null}',
    '{"version":1,"passedExercises":null,"finishedLessons":[],"lastExercise":null}',
    '{"version":1,"passedExercises":{},"finishedLessons":[1],"lastExercise":null}',
    '{"version":1,"passedExercises":{},"finishedLessons":[],"lastExercise":7}',
  ])('sets aside what it cannot read, says so once and starts again: %s', (stored) => {
    const storage = memoryStorage({ [PROGRESS_KEY]: stored });
    const store = createProgressStore(storage);
    expect(store.load()).toEqual({
      status: 'unreadable',
      progress: EMPTY_PROGRESS,
      keptUnder: UNREADABLE_KEY,
    });
    expect(storage.getItem(UNREADABLE_KEY)).toBe(stored);
    expect(store.load().status).toBe('empty');
    expect(store.save(some).progress).toEqual(some);
    expect(storage.getItem(UNREADABLE_KEY)).toBe(stored);
  });

  test('never writes over unreadable data it could not set aside', () => {
    const storage = memoryStorage({ [PROGRESS_KEY]: 'not json' });
    const store = createProgressStore({
      ...storage,
      setItem: (key, value) => (key === UNREADABLE_KEY ? refuse() : storage.setItem(key, value)),
    });
    expect(store.load().status).toBe('unavailable');
    expect(store.save(some)).toEqual({ saved: false, progress: some });
    expect(storage.getItem(PROGRESS_KEY)).toBe('not json');
  });

  test('keeps the progress it was given when the browser refuses the storage', () => {
    const store = createProgressStore({ getItem: refuse, setItem: refuse, removeItem: refuse });
    expect(store.load()).toEqual({ status: 'unavailable', progress: EMPTY_PROGRESS });
    expect(store.save(some)).toEqual({ saved: false, progress: some });
  });

  test('says so when the storage is full', () => {
    const store = createProgressStore({ ...memoryStorage(), setItem: refuse });
    expect(store.save(some)).toEqual({ saved: false, progress: some });
  });
});
