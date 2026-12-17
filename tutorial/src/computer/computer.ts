import type { ProgressStorage } from '../progress/progress.ts';

export type Computer = 'windows' | 'mac';

export const COMPUTERS: readonly Computer[] = ['windows', 'mac'];

/** What a sentence calls the system that runs on it. */
export const SYSTEM_NAMES: Record<Computer, string> = { windows: 'Windows', mac: 'macOS' };

/** Apart from the progress, whose saved form has no place for it. */
export const COMPUTER_KEY = 'advantage-360-tutorial-computer';

/** From `navigator.platform`. Anything but a Mac is taken for Windows. */
export function detectComputer(platform: string): Computer {
  return platform.startsWith('Mac') ? 'mac' : 'windows';
}

/** The computer that was chosen, or else the one in use. */
export function loadComputer(storage: ProgressStorage, platform: string): Computer {
  let saved: string | null;
  try {
    saved = storage.getItem(COMPUTER_KEY);
  } catch {
    // The browser refuses its storage, and the page already says so for the progress.
    saved = null;
  }
  return COMPUTERS.find((computer) => computer === saved) ?? detectComputer(platform);
}

export function saveComputer(storage: ProgressStorage, computer: Computer): void {
  try {
    storage.setItem(COMPUTER_KEY, computer);
  } catch {
    // The choice then holds until the page closes. The page already says that it cannot save.
  }
}

/**
 * The version for this computer of anything that differs:
 * forComputer(computer, { windows: 'Press Win', mac: 'Press Cmd' })
 */
export function forComputer<T>(computer: Computer, versions: Record<Computer, T>): T {
  return versions[computer];
}
