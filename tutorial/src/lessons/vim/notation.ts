import type { KeyName } from '../../keyboard/index.ts';

/** The named keys that the solutions use, as Vim writes them. `<C-v>` and the like are read apart. */
export const NAMED_KEYS = {
  '<Esc>': 'ESC',
  '<CR>': 'ENTER',
  '<Up>': 'UP',
  '<Down>': 'DOWN',
  '<Left>': 'LEFT',
  '<Right>': 'RIGHT',
} as const satisfies Record<string, KeyName>;

const KEY = new RegExp([...Object.keys(NAMED_KEYS), '<C-[a-z]>', '[^]'].join('|'), 'g');

/**
 * Splits keys in Vim's notation into single presses: `ciwnew<Esc>` gives `c i w n e w <Esc>`.
 * Any other `<` is the character itself, as in the pattern `\<user\>`.
 */
export function splitKeys(keys: string): string[] {
  return keys.match(KEY) ?? [];
}
