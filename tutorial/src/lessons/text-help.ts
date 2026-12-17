import type { Computer } from '../computer/computer.ts';
import { MAC_SHORTCUTS } from './mac-sources.ts';
import type { TextExercise } from './types.ts';

type Help = Partial<Pick<TextExercise, 'ask' | 'hint' | 'solution' | 'sources'>>;

/**
 * A text to change whose help names the keys of one computer. Those keys are not the same on the other
 * one, so the Mac version has an id of its own and is passed by itself.
 */
export function withHelp(
  computer: Computer,
  exercise: TextExercise,
  help: Record<Computer, Help>,
): TextExercise {
  return computer === 'mac'
    ? { ...exercise, id: `mac-${exercise.id}`, sources: [MAC_SHORTCUTS], ...help.mac }
    : { ...exercise, ...help.windows };
}
