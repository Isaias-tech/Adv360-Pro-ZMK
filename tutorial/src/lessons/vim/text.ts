import { isKeyName } from '../../keyboard/keys.ts';
import type { Inline, Paragraph } from '../types.ts';

const MARKED = /`([^`]+)`|\[([A-Z][A-Z_0-9]*)\]/g;

/**
 * A paragraph from one string: `` `dw` `` is code and `[ESC]` is the key with that firmware name.
 * Text with a backtick in its code, such as the marks of chapter 6, is written as a plain `Paragraph`.
 */
export function paragraph(text: string): Paragraph {
  const words: Inline[] = [];
  let end = 0;
  for (const match of text.matchAll(MARKED)) {
    const [marked, code, key] = match;
    if (key !== undefined && !isKeyName(key)) {
      throw new Error(`"${key}" in "${text}" is not the name of a key.`);
    }
    words.push(text.slice(end, match.index), code !== undefined ? { code } : { key: key! });
    end = match.index + marked.length;
  }
  words.push(text.slice(end));
  return words.filter((word) => word !== '');
}

/** A text to edit, one argument per line. */
export function lines(...rows: string[]): string {
  return rows.join('\n');
}
