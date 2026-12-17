import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import type { Computer } from '../computer/computer.ts';
import { isModifierKey, keyForCode } from '../keyboard/index.ts';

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

function isModifierCode(code: string): boolean {
  const key = keyForCode(code);
  return key !== null && isModifierKey(key);
}

function hasCmd(codes: readonly string[]): boolean {
  return codes.some((code) => code.startsWith('Meta'));
}

/**
 * The keys still down at this event, without the event's own key. A Mac may not report the release of
 * a key let go while Cmd is down, so there the ordinary keys are let go together with Cmd.
 */
export function stillHeld(
  held: readonly string[],
  event: ModifierFlags & Pick<KeyboardEvent, 'code'>,
  computer: Computer,
): readonly string[] {
  const down = reallyDown(held, event).filter((code) => code !== event.code);
  const isCmdLetGo = hasCmd(held) && !hasCmd(down);
  return computer === 'mac' && isCmdLetGo ? down.filter(isModifierCode) : down;
}

/**
 * True for Caps on a Mac: Chrome reports each press once, as `keydown` when it goes on and as `keyup`
 * when it goes off. https://chromium.googlesource.com/chromium/src/+/main/ui/events/cocoa/cocoa_event_utils.mm
 */
export function releaseIsPress(code: string, computer: Computer): boolean {
  return computer === 'mac' && code === 'CapsLock';
}

/** The keys down after this press. On a Mac, Caps would stay among them until it is pressed again. */
export function heldAfterPress(
  held: readonly string[],
  event: ModifierFlags & Pick<KeyboardEvent, 'code'>,
  computer: Computer,
): readonly string[] {
  const down = stillHeld(held, event, computer);
  return releaseIsPress(event.code, computer) ? down : [...down, event.code];
}

/**
 * Listens on the window, ahead of every other handler, so that no press or release is missed. A
 * release after the window lost focus never arrives: without the reset, Alt+Tab leaves Alt held.
 */
export function useHeldKeys(computer: Computer): HeldKeys {
  const [held, setHeld] = useState<readonly string[]>([]);
  const heldRef = useRef<readonly string[]>([]);

  useEffect(() => {
    const update = (codes: readonly string[]) => {
      heldRef.current = codes;
      setHeld(codes);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== '' && !event.repeat) {
        update(heldAfterPress(heldRef.current, event, computer));
      }
    };
    const onKeyUp = (event: KeyboardEvent) => update(stillHeld(heldRef.current, event, computer));
    const onBlur = () => update([]);

    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp, true);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp, true);
      window.removeEventListener('blur', onBlur);
    };
  }, [computer]);

  return { held, heldRef };
}
