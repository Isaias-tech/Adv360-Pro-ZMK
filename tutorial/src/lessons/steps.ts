import type { Chord, KeyName, Modifier } from '../keyboard/index.ts';

/** One step per key. */
export function keys(...names: KeyName[]): Chord[] {
  return names.map((key) => ({ key }));
}

/** One step per key, each with the same modifiers held. */
export function holding(held: Modifier[], ...names: KeyName[]): Chord[] {
  return names.map((key) => ({ held, key }));
}
