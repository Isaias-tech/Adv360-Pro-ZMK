import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

export interface HeldKeys {
  /** `KeyboardEvent.code` of the keys that are down, oldest first. */
  held: readonly string[];
  /** The same, up to date inside an event handler. */
  heldRef: RefObject<readonly string[]>;
}

type ModifierFlags = Pick<KeyboardEvent, 'ctrlKey' | 'altKey' | 'shiftKey' | 'metaKey'>;

/** Windows can take a release, but every event knows which modifiers are really down. */
export function reallyDown(held: readonly string[], event: ModifierFlags): readonly string[] {
  return held.filter(
    (code) =>
      (event.ctrlKey || !code.startsWith('Control')) &&
      (event.altKey || !code.startsWith('Alt')) &&
      (event.shiftKey || !code.startsWith('Shift')) &&
      (event.metaKey || !code.startsWith('Meta')),
  );
}

/**
 * Listens on the window, ahead of every other handler, so that no press or release is missed. A
 * release after the window lost focus never arrives: without the reset, Alt+Tab leaves Alt held.
 */
export function useHeldKeys(): HeldKeys {
  const [held, setHeld] = useState<readonly string[]>([]);
  const heldRef = useRef<readonly string[]>([]);

  useEffect(() => {
    const update = (codes: readonly string[]) => {
      heldRef.current = codes;
      setHeld(codes);
    };
    const othersDown = (event: KeyboardEvent) =>
      reallyDown(heldRef.current, event).filter((code) => code !== event.code);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== '' && !event.repeat) {
        update([...othersDown(event), event.code]);
      }
    };
    const onKeyUp = (event: KeyboardEvent) => update(othersDown(event));
    const onBlur = () => update([]);

    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp, true);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp, true);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  return { held, heldRef };
}
