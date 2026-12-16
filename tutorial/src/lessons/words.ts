import type { KeyName } from '../keyboard/index.ts';
import type { Inline, Paragraph } from './types.ts';

type Mark = KeyName | { code: string };

/** Code inside `words`. */
export function code(text: string): Mark {
  return { code: text };
}

/**
 * A paragraph with keys, by their firmware name, and code in it:
 * words`Hold ${'RCTRL'} and type ${code('()')}.`
 */
export function words(texts: TemplateStringsArray, ...marks: Mark[]): Paragraph {
  return texts.flatMap((text, index): Inline[] => {
    const mark = marks[index];
    const inline = typeof mark === 'string' ? { key: mark } : mark;
    return [...(text === '' ? [] : [text]), ...(inline ? [inline] : [])];
  });
}
