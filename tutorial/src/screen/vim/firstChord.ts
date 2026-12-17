import { chordsForCharacter, isKeyName, keyboard } from '../../keyboard/index.ts';
import type { Chord, KeyName } from '../../keyboard/index.ts';

const NAMED_KEYS: Record<string, KeyName> = {
  '<Esc>': 'ESC',
  '<CR>': 'ENTER',
  '<Up>': 'UP',
  '<Down>': 'DOWN',
  '<Left>': 'LEFT',
  '<Right>': 'RIGHT',
};

/** The key that starts a solution in Vim's notation, such as `<C-v>jj`. */
export function firstChord([command = '']: readonly string[]): Chord | null {
  const named = command.match(/^<[^<>\s]+>/)?.[0];
  if (!named) {
    return chordsForCharacter(keyboard, command.charAt(0), 'us')[0] ?? null;
  }
  const withCtrl = named.match(/^<C-(.)>$/)?.[1]?.toUpperCase();
  if (withCtrl && isKeyName(withCtrl)) {
    return { held: ['CTRL'], key: withCtrl };
  }
  const key = NAMED_KEYS[named];
  return key ? { key } : null;
}
