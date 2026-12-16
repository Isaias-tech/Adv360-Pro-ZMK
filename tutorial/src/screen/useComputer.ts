import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { loadComputer, saveComputer } from '../computer/computer.ts';
import type { Computer } from '../computer/computer.ts';
import { browserStorage } from './useProgress.ts';

export interface ComputerControl {
  /** The computer whose keys and lessons the page shows. */
  computer: Computer;
  /** Shows another one and saves the choice. */
  chooseComputer: (computer: Computer) => void;
}

export const ComputerContext = createContext<ComputerControl | null>(null);

/** The choice itself, for the top of the page. Everything below it asks `useComputer`. */
export function useComputerChoice(): ComputerControl {
  const [computer, setComputer] = useState(() => loadComputer(browserStorage, navigator.platform));

  const chooseComputer = useCallback((chosen: Computer) => {
    saveComputer(browserStorage, chosen);
    setComputer(chosen);
  }, []);

  return useMemo(() => ({ computer, chooseComputer }), [computer, chooseComputer]);
}

export function useComputer(): ComputerControl {
  const control = useContext(ComputerContext);
  if (!control) {
    throw new Error('useComputer is used outside of ComputerContext.');
  }
  return control;
}
