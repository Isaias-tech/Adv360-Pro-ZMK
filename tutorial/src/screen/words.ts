import {
  BASE_LAYER,
  actionName,
  cueBinding,
  cueChord,
  cueHeldKey,
  findKeys,
  keyName,
  keyboard,
} from '../keyboard/index.ts';
import type { Chord, ChordCue, HeldKey, KeyData, KeyName, Layout } from '../keyboard/index.ts';
import type { Exercise, MouseAction } from '../lessons/types.ts';
import type { Mistake } from '../practice/index.ts';

export const LEAVE_WORDS = 'Hold both Shift keys to leave the exercise';

export const LAYOUT_NAMES: Record<Layout, string> = {
  us: 'US layout',
  es: 'Spanish layout',
};

const SIDED_NAMES: Partial<Record<HeldKey | KeyName, string>> = {
  CTRL: 'Ctrl',
  SHIFT: 'Shift',
  LCTRL: 'left Ctrl',
  RCTRL: 'right Ctrl',
  LSHFT: 'left Shift',
  RSHFT: 'right Shift',
};

/** A key as a sentence names it, with its side where there are two. */
export function sidedName(key: HeldKey | KeyName): string {
  return SIDED_NAMES[key] ?? keyName(key as KeyName);
}

function capitalized(words: string): string {
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function fingerName({ hand, finger }: Pick<KeyData, 'hand' | 'finger'>): string {
  return finger === 'thumb' ? `${hand} thumb` : `${hand} ${finger} finger`;
}

/** "right thumb, above Enter". Two keys that both count are joined with "or". */
export function whereIs(keys: readonly KeyData[]): string {
  return keys.map((key) => `${fingerName(key)}, ${key.place}`).join(', or ');
}

/** The keys of a chord without their sides: "Ctrl", "Alt", "L". */
export function chordLabels(chord: Chord): string[] {
  return [...(chord.held ?? []), chord.key].map((key) =>
    sidedName(key).replace(/^(left|right) /, ''),
  );
}

export function chordName(chord: Chord): string {
  return chordLabels(chord).join('+');
}

export interface StepLine {
  verb: 'Hold' | 'Press' | 'Turn on';
  name: string;
  where: string;
}

const VERBS = { hold: 'Hold', press: 'Press', toggle: 'Turn on' } as const;

/** What each finger does for a chord, in the order they move: modifiers, the layer, the key. */
export function stepLines(chord: Chord, { layer, cues }: ChordCue): StepLine[] {
  const layerName = keyboard.layers.find(({ number }) => number === layer)?.name ?? '';
  const names = [
    ...(chord.held ?? []).map(sidedName),
    ...(layer === BASE_LAYER ? [] : [layerName]),
    sidedName(chord.key),
  ];
  return cues.map(({ role, keys }, index) => ({
    verb: VERBS[role],
    name: names[index] ?? '',
    where: whereIs(keys),
  }));
}

/** The same for a key that the keymap gives a job of its own, named by what it is on the base layer. */
function bindingLines(binding: string): StepLine[] {
  const { cues } = cueBinding(keyboard, binding);
  return cues.map(({ role, keys }) => {
    const action = keys[0]?.actions[BASE_LAYER] ?? { kind: 'nothing' };
    return { verb: VERBS[role], name: actionName(action, keyboard.layers), where: whereIs(keys) };
  });
}

/** What to hold while the mouse is used. */
function heldLines(held: readonly HeldKey[]): StepLine[] {
  return held.map((key) => ({
    verb: 'Hold',
    name: sidedName(key),
    where: whereIs(cueHeldKey(keyboard, key).keys),
  }));
}

/** What to do with the keys now; none for an exercise without a single next key. */
export function exerciseLines(exercise: Exercise, chord: Chord | null): StepLine[] {
  if (chord) {
    return stepLines(chord, cueChord(keyboard, chord));
  }
  if (exercise.kind === 'self-check' && exercise.binding) {
    return bindingLines(exercise.binding);
  }
  return exercise.kind === 'mouse' ? heldLines(exercise.held) : [];
}

/** The same in one sentence, for a screen reader. */
export function stepSentence(lines: readonly StepLine[]): string {
  return lines.map(({ verb, name, where }) => `${verb} ${name}: ${where}.`).join(' ');
}

const ACTION_NAMES: Record<MouseAction, string> = {
  click: 'a click',
  drag: 'a drag',
  wheel: 'a turn of the wheel',
};

export function wrongLayoutWords(layout: Layout, isFullScreen: boolean): string {
  const switching =
    `Windows is using another layout. This exercise needs the ${LAYOUT_NAMES[layout]}. ` +
    'Press Win+Space to switch.';
  return isFullScreen
    ? `${switching} If nothing changes, leave full screen and press it again.`
    : switching;
}

/** "Character 4 of line 2", or only the character in a text of one line. */
function placeInText(text: string, at: number): string {
  const linesBefore = text.slice(0, at).split('\n');
  const character = `Character ${linesBefore.at(-1)!.length + 1}`;
  return text.includes('\n') ? `${character} of line ${linesBefore.length}` : character;
}

export interface MistakeContext {
  layout: Layout;
  isFullScreen: boolean;
  /** The text so far, for a mistake in a text. */
  text: string;
}

/** What went wrong, and what to do about it. */
export function mistakeWords(mistake: Mistake, context: MistakeContext): string {
  switch (mistake.reason) {
    case 'wrong-key': {
      const keys = cueChord(keyboard, { key: mistake.wanted }).cues.at(-1)?.keys ?? [];
      const where = whereIs(keys).replace(', ', ': ');
      const wanted = capitalized(sidedName(mistake.wanted));
      return `That was ${sidedName(mistake.pressed)}. ${wanted} is under your ${where}.`;
    }
    case 'unknown-key':
      return `The page did not recognise that key. Press ${sidedName(mistake.wanted)}.`;
    case 'keypad-on':
      return 'Keypad is on. Press Kp, left of the centre on the number row, to turn it off.';
    case 'wrong-side': {
      const side = sidedName(mistake.wanted).split(' ')[0];
      const where = whereIs(cueHeldKey(keyboard, mistake.wanted).keys);
      return `That was the ${sidedName(mistake.pressed)}. Use the ${side} one: ${where}.`;
    }
    case 'missing-modifier':
      return mistake.pressed
        ? `That was ${sidedName(mistake.pressed)} alone. Hold ${sidedName(mistake.wanted)} first.`
        : `Hold ${sidedName(mistake.wanted)} first, and keep it down until you are done.`;
    case 'extra-modifier':
      return `${capitalized(sidedName(mistake.pressed))} was held too. Let go and try again.`;
    case 'caps-on': {
      const caps = findKeys(keyboard, 'CAPS', BASE_LAYER)[0];
      const where = caps ? `, ${caps.place} of the ${caps.hand} hand,` : '';
      return `Caps is on. Press Caps${where} to turn it off, then correct the text.`;
    }
    case 'wrong-layout':
      return wrongLayoutWords(context.layout, context.isFullScreen);
    case 'wrong-text': {
      const where = whereIs(findKeys(keyboard, 'BSPC', BASE_LAYER));
      return `${placeInText(context.text, mistake.at)} is wrong. Go back with Backspace: ${where}.`;
    }
    case 'wrong-action': {
      const wanted = ACTION_NAMES[mistake.wanted];
      return `That was ${ACTION_NAMES[mistake.done]}. This one asks for ${wanted}.`;
    }
  }
}
