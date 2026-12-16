import { useState } from 'react';

/** The owner's choice, kept until the tab closes. */
let chosen: boolean | null = null;

/** Beside the Vim editor the keyboard is shown only when there is room, or when asked for. */
export function useKeyboardFold(): [isShown: boolean, toggle: () => void] {
  const [isShown, setIsShown] = useState(
    () => chosen ?? window.matchMedia('(min-width: 1200px) and (min-height: 900px)').matches,
  );
  const toggle = () => {
    chosen = !isShown;
    setIsShown(chosen);
  };
  return [isShown, toggle];
}
