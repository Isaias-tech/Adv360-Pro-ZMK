import { describe, expect, test } from 'vitest';
import { PROGRESS_KEY } from '../progress/progress.ts';
import {
  COMPUTER_KEY,
  detectComputer,
  forComputer,
  loadComputer,
  saveComputer,
} from './computer.ts';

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

test.each([
  ['MacIntel', 'mac'],
  ['Win32', 'windows'],
  ['Linux x86_64', 'windows'],
  ['', 'windows'],
])('the platform %j is taken for %s', (platform, computer) => {
  expect(detectComputer(platform)).toBe(computer);
});

describe('the computer to show', () => {
  test('is the one in use when nothing was chosen', () => {
    expect(loadComputer(memoryStorage(), 'MacIntel')).toBe('mac');
    expect(loadComputer(memoryStorage(), 'Win32')).toBe('windows');
  });

  test('is the chosen one, on either computer', () => {
    const storage = memoryStorage();
    saveComputer(storage, 'windows');
    expect(loadComputer(storage, 'MacIntel')).toBe('windows');
    saveComputer(storage, 'mac');
    expect(loadComputer(storage, 'Win32')).toBe('mac');
  });

  test('is the one in use when the saved one is not known', () => {
    expect(loadComputer(memoryStorage({ [COMPUTER_KEY]: 'amiga' }), 'MacIntel')).toBe('mac');
  });

  test('is the one in use when the browser refuses its storage', () => {
    const storage = { getItem: refuse, setItem: refuse, removeItem: refuse };
    expect(loadComputer(storage, 'MacIntel')).toBe('mac');
    expect(() => saveComputer(storage, 'windows')).not.toThrow();
  });

  test('is saved apart from the progress', () => {
    const storage = memoryStorage({ [PROGRESS_KEY]: 'progress' });
    saveComputer(storage, 'mac');
    expect(storage.getItem(PROGRESS_KEY)).toBe('progress');
  });
});

test('forComputer gives the version of that computer', () => {
  const versions = { windows: ['Win'], mac: ['Cmd'] };
  expect(forComputer('windows', versions)).toEqual(['Win']);
  expect(forComputer('mac', versions)).toEqual(['Cmd']);
});
