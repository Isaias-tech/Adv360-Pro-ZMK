import { KEY_NAMES, isKeyName, keyForCode } from './keys.ts';
import type { KeyName } from './keys.ts';

/** The Windows layouts the lessons use: US, and Spanish (Latin America). */
export type Layout = 'us' | 'es';

/**
 * What a key types: plain, with Shift, with Ctrl+Alt. An accent that waits for the next letter is
 * written as its combining character.
 */
type KeyCharacters = readonly [plain: string, shifted: string, ctrlAlt?: string];
type LayoutTable = Partial<Record<KeyName, KeyCharacters>>;

const GRAVE_ACCENT = '̀';
const ACUTE_ACCENT = '́';
const CIRCUMFLEX = '̂';
const DIAERESIS = '̈';

/** The sign alone, typed as the accent and then Space. */
const ACCENT_OF_SIGN: Record<string, string> = {
  '`': GRAVE_ACCENT,
  '´': ACUTE_ACCENT,
  '^': CIRCUMFLEX,
  '¨': DIAERESIS,
};

const LETTERS: LayoutTable = Object.fromEntries(
  [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']
    .filter(isKeyName)
    .map((letter) => [letter, [letter.toLowerCase(), letter]]),
);

const SAME_IN_BOTH: LayoutTable = {
  ...LETTERS,
  SPACE: [' ', ' '],
  ENTER: ['\n', '\n'],
  TAB: ['\t', '\t'],
};

const TABLES: Record<Layout, LayoutTable> = {
  us: {
    ...SAME_IN_BOTH,
    GRAVE: ['`', '~'],
    N1: ['1', '!'],
    N2: ['2', '@'],
    N3: ['3', '#'],
    N4: ['4', '$'],
    N5: ['5', '%'],
    N6: ['6', '^'],
    N7: ['7', '&'],
    N8: ['8', '*'],
    N9: ['9', '('],
    N0: ['0', ')'],
    MINUS: ['-', '_'],
    EQUAL: ['=', '+'],
    LBKT: ['[', '{'],
    RBKT: [']', '}'],
    BSLH: ['\\', '|'],
    SEMI: [';', ':'],
    SQT: ["'", '"'],
    COMMA: [',', '<'],
    DOT: ['.', '>'],
    FSLH: ['/', '?'],
  },
  es: {
    ...SAME_IN_BOTH,
    Q: ['q', 'Q', '@'],
    GRAVE: ['|', '°', '¬'],
    N1: ['1', '!'],
    N2: ['2', '"'],
    N3: ['3', '#'],
    N4: ['4', '$'],
    N5: ['5', '%'],
    N6: ['6', '&'],
    N7: ['7', '/'],
    N8: ['8', '('],
    N9: ['9', ')'],
    N0: ['0', '='],
    MINUS: ["'", '?', '\\'],
    EQUAL: ['¿', '¡'],
    LBKT: [ACUTE_ACCENT, DIAERESIS],
    RBKT: ['+', '*', '~'],
    BSLH: ['}', ']', GRAVE_ACCENT],
    SEMI: ['ñ', 'Ñ'],
    SQT: ['{', '[', CIRCUMFLEX],
    COMMA: [',', ';'],
    DOT: ['.', ':'],
    FSLH: ['-', '_'],
  },
};

function isAccent(character: string): boolean {
  return /^\p{M}$/u.test(character);
}

/** What to print on a key for what it types: an accent goes over a dotted circle. */
function printed(character: string): string {
  return isAccent(character) ? `◌${character}` : character;
}

/** The signs on a key, or null for a key that types none, such as Enter. */
export function signsOnKey(key: KeyName, layout: Layout): { label: string; shiftedLabel: string | null } | null {
  const characters = TABLES[layout][key];
  if (!characters || /^\s$/.test(characters[0])) {
    return null;
  }
  const [plain, shifted] = characters;
  if (plain.toUpperCase() === shifted) {
    return { label: shifted, shiftedLabel: null };
  }
  return { label: printed(plain), shiftedLabel: printed(shifted) };
}

export type KeyLevel = 'plain' | 'shift' | 'ctrl-alt';

export interface TypedKey {
  key: KeyName;
  level: KeyLevel;
}

function findCharacter(character: string, layout: Layout): TypedKey | null {
  for (const key of KEY_NAMES) {
    const [plain, shifted, ctrlAlt] = TABLES[layout][key] ?? [];
    if (plain === character) {
      return { key, level: 'plain' };
    }
    if (shifted === character) {
      return { key, level: 'shift' };
    }
    if (ctrlAlt === character) {
      return { key, level: 'ctrl-alt' };
    }
  }
  return null;
}

/** The keys that type a character, one after the other; none if the layout cannot type it. */
export function keysForCharacter(character: string, layout: Layout): TypedKey[] {
  const single = findCharacter(character, layout);
  if (single && !isAccent(character)) {
    return [single];
  }

  const [letter = '', decomposedAccent = ''] = character.normalize('NFD');
  const spacingAccent = ACCENT_OF_SIGN[character];
  const accentKey = findCharacter(spacingAccent ?? decomposedAccent, layout);
  const letterKey = findCharacter(spacingAccent ? ' ' : letter, layout);
  return accentKey && letterKey ? [accentKey, letterKey] : [];
}

/** One key press as the browser reported it, without Ctrl, Alt or Win held. */
export interface Keystroke {
  code: string;
  /** `KeyboardEvent.key`. */
  character: string;
  shift: boolean;
}

/** False when the character is not what this layout types with the key: Windows uses another one. */
export function matchesLayout({ code, character, shift }: Keystroke, layout: Layout): boolean {
  const key = keyForCode(code);
  const characters = key && TABLES[layout][key];
  const isCharacter = character === 'Dead' || character.length === 1;
  if (!characters || !isCharacter) {
    return true;
  }
  const expected = characters[shift ? 1 : 0];
  if (character === 'Dead') {
    return isAccent(expected);
  }
  if (key === 'SPACE' && character in ACCENT_OF_SIGN) {
    return true;
  }
  // Caps changes the case and not the layout. After an accent the browser reports the accented letter.
  const typed = character.toLowerCase();
  const letter = typed.normalize('NFD')[0];
  return typed === expected.toLowerCase() || (/^[aeiou]$/.test(letter ?? '') && letter === expected.toLowerCase());
}
