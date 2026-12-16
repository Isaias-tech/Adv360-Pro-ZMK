import { useCallback, useEffect, useRef, useState } from 'react';

/** The Keyboard Lock API, which only Chromium browsers have: https://wicg.github.io/keyboard-lock/ */
interface KeyboardLock {
  lock?: () => Promise<void>;
  unlock?: () => void;
}

function keyboardLock(): KeyboardLock {
  return (navigator as Navigator & { keyboard?: KeyboardLock }).keyboard ?? {};
}

/**
 * `locked`: shortcuts come to the page. `unlocked`: full screen, but Chrome kept them.
 * `refused`: there is no full screen. `lost`: it ended without the page's button.
 */
export type FullScreenStatus = 'off' | 'locked' | 'unlocked' | 'refused' | 'lost';

export interface FullScreen {
  status: FullScreenStatus;
  isOn: boolean;
  toggle: () => void;
}

async function lockKeyboard(): Promise<FullScreenStatus> {
  const { lock } = keyboardLock();
  if (!lock) {
    return 'unlocked';
  }
  try {
    await lock.call(keyboardLock());
    return 'locked';
  } catch {
    return 'unlocked';
  }
}

export function useFullScreen(): FullScreen {
  const [status, setStatus] = useState<FullScreenStatus>('off');
  const isLeaving = useRef(false);

  useEffect(() => {
    const onChange = () => {
      if (document.fullscreenElement) {
        return;
      }
      keyboardLock().unlock?.();
      setStatus(isLeaving.current ? 'off' : 'lost');
      isLeaving.current = false;
    };
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggle = useCallback(async () => {
    if (document.fullscreenElement) {
      isLeaving.current = true;
      try {
        await document.exitFullscreen();
      } catch {
        isLeaving.current = false;
      }
      return;
    }
    try {
      await document.documentElement.requestFullscreen();
    } catch {
      setStatus('refused');
      return;
    }
    const lockStatus = await lockKeyboard();
    // Full screen can end while Chrome decides about the lock.
    if (document.fullscreenElement) {
      setStatus(lockStatus);
    } else {
      keyboardLock().unlock?.();
    }
  }, []);

  return { status, isOn: status === 'locked' || status === 'unlocked', toggle };
}
