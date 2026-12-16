import { BASE_LAYER, findKeys } from './keyboard.ts';
import type { KeyData, Keyboard } from './keyboard.ts';
import type { KeyName } from './keys.ts';
import { keysForCharacter } from './layouts.ts';
import type { Layout } from './layouts.ts';

/** `CTRL` and `SHIFT` mean either side; the others name one key. */
export type Modifier = 'CTRL' | 'SHIFT' | ModifierKey;

export const MODIFIER_KEYS = ['LCTRL', 'RCTRL', 'LSHFT', 'RSHFT', 'LALT', 'LGUI'] as const;
export type ModifierKey = (typeof MODIFIER_KEYS)[number];

/** One key, pressed while the modifiers are held. Keys are named by what they send. */
export interface Chord {
  held?: readonly Modifier[];
  key: KeyName;
}

/** What can be held while the mouse is used. */
export type HeldKey = Modifier | 'SPACE';

/** One thing to do with a finger. Any one of `keys` will do; none means the keymap has no such key. */
export interface KeyCue {
  role: 'press' | 'hold' | 'toggle';
  keys: KeyData[];
}

/** What to show on the keyboard, in the order the fingers move. */
export interface ChordCue {
  /** The layer to draw. */
  layer: number;
  cues: KeyCue[];
}

export function isModifierKey(name: KeyName): name is ModifierKey {
  return (MODIFIER_KEYS as readonly KeyName[]).includes(name);
}

/** The keys that count as this one: both sides, or the key itself. */
export function matchingKeys(held: HeldKey): readonly KeyName[] {
  switch (held) {
    case 'CTRL':
      return ['LCTRL', 'RCTRL'];
    case 'SHIFT':
      return ['LSHFT', 'RSHFT'];
    default:
      return [held];
  }
}

export function cueHeldKey(keyboard: Keyboard, held: HeldKey): KeyCue {
  return {
    role: 'hold',
    keys: matchingKeys(held).flatMap((name) => findKeys(keyboard, name, BASE_LAYER)),
  };
}

function layerKeys(keyboard: Keyboard, kind: 'hold-layer' | 'toggle-layer', layer: number): KeyData[] {
  return keyboard.keys.filter((key) => {
    const action = key.actions[BASE_LAYER];
    return action?.kind === kind && action.layer === layer;
  });
}

/** The key that turns a layer on. To be held, it is taken from the hand that does not press `target`. */
function cueLayer(keyboard: Keyboard, layer: number, target: KeyData): KeyCue {
  const held = layerKeys(keyboard, 'hold-layer', layer);
  if (held.length > 0) {
    const otherHand = held.filter((key) => key.hand !== target.hand);
    return { role: 'hold', keys: otherHand.length > 0 ? otherHand : held };
  }
  return { role: 'toggle', keys: layerKeys(keyboard, 'toggle-layer', layer) };
}

/** Looks for the key to press from the base layer up, and adds the key for the layer it is on. */
function cuePress(keyboard: Keyboard, findOnLayer: (layer: number) => KeyData[]): ChordCue {
  for (const { number } of keyboard.layers) {
    const keys = findOnLayer(number);
    if (keys.length > 0) {
      const layer = number === BASE_LAYER ? [] : [cueLayer(keyboard, number, keys[0]!)];
      return { layer: number, cues: [...layer, { role: 'press', keys }] };
    }
  }
  return { layer: BASE_LAYER, cues: [{ role: 'press', keys: [] }] };
}

export function cueChord(keyboard: Keyboard, chord: Chord): ChordCue {
  const modifiers = (chord.held ?? []).map((modifier) => cueHeldKey(keyboard, modifier));
  const { layer, cues } = cuePress(keyboard, (number) => findKeys(keyboard, chord.key, number));
  return { layer, cues: [...modifiers, ...cues] };
}

/** The same for a key without a name here, by its raw text in the keymap, such as `&macro_ver`. */
export function cueBinding(keyboard: Keyboard, binding: string): ChordCue {
  return cuePress(keyboard, (number) =>
    keyboard.keys.filter((key) => {
      const action = key.actions[number];
      return action?.kind === 'other' && action.raw === binding;
    }),
  );
}

/**
 * How to type a character, with Shift on the other hand. An accented letter takes two chords: the
 * accent, then the letter. None if the layout cannot type it.
 */
export function chordsForCharacter(keyboard: Keyboard, character: string, layout: Layout): Chord[] {
  return keysForCharacter(character, layout).map(({ key, level }) => {
    switch (level) {
      case 'plain':
        return { key };
      case 'shift': {
        const hand = findKeys(keyboard, key, BASE_LAYER)[0]?.hand;
        return { held: [hand === 'left' ? 'RSHFT' : 'LSHFT'], key };
      }
      case 'ctrl-alt':
        return { held: ['RCTRL', 'LALT'], key };
      case 'option':
        return { held: ['LALT'], key };
    }
  });
}
