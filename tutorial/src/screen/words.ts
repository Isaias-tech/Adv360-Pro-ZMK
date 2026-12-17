import { SYSTEM_NAMES } from '../computer/computer.ts';
import type { Computer } from '../computer/computer.ts';
import {
  BASE_LAYER,
  actionName,
  cueBinding,
  cueChord,
  cueHeldKey,
  findKeys,
  keyName,
  keyboard,
  matchingKeys,
} from '../keyboard/index.ts';
import type { Chord, ChordCue, HeldKey, KeyData, KeyName, Layout } from '../keyboard/index.ts';
import type { Exercise, MouseAction } from '../lessons/types.ts';
import type { Mistake } from '../practice/index.ts';

export const LEAVE_WORDS = 'Hold both Shift keys to leave the exercise';

export const LAYOUT_NAMES: Record<Layout, string> = {
  us: 'US layout',
  es: 'Spanish layout',
  'es-mac': 'Spanish layout',
};

/** The keys that there are two of. */
const SIDES: Partial<Record<HeldKey | KeyName, 'left' | 'right'>> = {
  LCTRL: 'left',
  RCTRL: 'right',
  LSHFT: 'left',
  RSHFT: 'right',
};

/** A key as a sentence names it, with its side where there are two. */
export function sidedName(key: HeldKey | KeyName, computer: Computer): string {
  const oneKey = key === 'CTRL' || key === 'SHIFT' ? matchingKeys(key)[0]! : key;
  const name = keyName(oneKey, computer);
  const side = SIDES[key];
  return side ? `${side} ${name}` : name;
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
export function chordLabels(chord: Chord, computer: Computer): string[] {
  return [...(chord.held ?? []), chord.key].map((key) =>
    sidedName(key, computer).replace(/^(left|right) /, ''),
  );
}

export function chordName(chord: Chord, computer: Computer): string {
  return chordLabels(chord, computer).join('+');
}

export interface StepLine {
  verb: 'Hold' | 'Press' | 'Turn on';
  name: string;
  where: string;
}

const VERBS = { hold: 'Hold', press: 'Press', toggle: 'Turn on' } as const;

/** What each finger does for a chord, in the order they move: modifiers, the layer, the key. */
export function stepLines(
  chord: Chord,
  { layer, cues }: ChordCue,
  computer: Computer,
): StepLine[] {
  const layerName = keyboard.layers.find(({ number }) => number === layer)?.name ?? '';
  const names = [
    ...(chord.held ?? []).map((key) => sidedName(key, computer)),
    ...(layer === BASE_LAYER ? [] : [layerName]),
    sidedName(chord.key, computer),
  ];
  return cues.map(({ role, keys }, index) => ({
    verb: VERBS[role],
    name: names[index] ?? '',
    where: whereIs(keys),
  }));
}

/** The same for a key that the keymap gives a job of its own, named by what it is on the base layer. */
function bindingLines(binding: string, computer: Computer): StepLine[] {
  const { cues } = cueBinding(keyboard, binding);
  return cues.map(({ role, keys }) => {
    const action = keys[0]?.actions[BASE_LAYER] ?? { kind: 'nothing' };
    const name = actionName(action, keyboard.layers, computer);
    return { verb: VERBS[role], name, where: whereIs(keys) };
  });
}

/** What to hold while the mouse is used. */
function heldLines(held: readonly HeldKey[], computer: Computer): StepLine[] {
  return held.map((key) => ({
    verb: 'Hold',
    name: sidedName(key, computer),
    where: whereIs(cueHeldKey(keyboard, key).keys),
  }));
}

/** What to do with the keys now; none for an exercise without a single next key. */
export function exerciseLines(
  exercise: Exercise,
  chord: Chord | null,
  computer: Computer,
): StepLine[] {
  if (chord) {
    return stepLines(chord, cueChord(keyboard, chord), computer);
  }
  if (exercise.kind === 'self-check' && exercise.binding) {
    return bindingLines(exercise.binding, computer);
  }
  return exercise.kind === 'mouse' ? heldLines(exercise.held, computer) : [];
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

const SWITCH_LAYOUT: Record<Computer, string> = {
  windows: 'Press Win+Space to switch.',
  mac: 'Press Control+Space to switch, or choose it in the Input menu.',
};

export function wrongLayoutWords(layout: Layout, isFullScreen: boolean, computer: Computer): string {
  const switching =
    `${SYSTEM_NAMES[computer]} is using another layout. This exercise needs the ` +
    `${LAYOUT_NAMES[layout]}. ${SWITCH_LAYOUT[computer]}`;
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
  computer: Computer;
  layout: Layout;
  isFullScreen: boolean;
  /** The text so far, for a mistake in a text. */
  text: string;
}

/** What went wrong, and what to do about it. */
export function mistakeWords(mistake: Mistake, context: MistakeContext): string {
  const nameOf = (key: HeldKey | KeyName) => sidedName(key, context.computer);
  switch (mistake.reason) {
    case 'wrong-key': {
      const keys = cueChord(keyboard, { key: mistake.wanted }).cues.at(-1)?.keys ?? [];
      const where = whereIs(keys).replace(', ', ': ');
      const wanted = capitalized(nameOf(mistake.wanted));
      return `That was ${nameOf(mistake.pressed)}. ${wanted} is under your ${where}.`;
    }
    case 'unknown-key':
      return `The page did not recognise that key. Press ${nameOf(mistake.wanted)}.`;
    case 'keypad-on':
      return 'Keypad is on. Press Kp, left of the centre on the number row, to turn it off.';
    case 'wrong-side': {
      const side = nameOf(mistake.wanted).split(' ')[0];
      const where = whereIs(cueHeldKey(keyboard, mistake.wanted).keys);
      return `That was the ${nameOf(mistake.pressed)}. Use the ${side} one: ${where}.`;
    }
    case 'missing-modifier':
      return mistake.pressed
        ? `That was ${nameOf(mistake.pressed)} alone. Hold ${nameOf(mistake.wanted)} first.`
        : `Hold ${nameOf(mistake.wanted)} first, and keep it down until you are done.`;
    case 'extra-modifier':
      return `${capitalized(nameOf(mistake.pressed))} was held too. Let go and try again.`;
    case 'caps-on': {
      const caps = findKeys(keyboard, 'CAPS', BASE_LAYER)[0];
      const where = caps ? `, ${caps.place} of the ${caps.hand} hand,` : '';
      return `Caps is on. Press Caps${where} to turn it off, then correct the text.`;
    }
    case 'wrong-layout':
      return wrongLayoutWords(context.layout, context.isFullScreen, context.computer);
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
