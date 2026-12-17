import info from '../../../config/info.json';
import keymapText from '../../../config/adv360.keymap?raw';
import { buildKeyboard } from './keyboard.ts';

/** The owner's keyboard, read from the firmware's own files when the page is built. */
export const keyboard = buildKeyboard(keymapText, info.layouts.LAYOUT.layout);

export { chordsForCharacter, cueBinding, cueChord, cueHeldKey, isModifierKey, matchingKeys } from './chord.ts';
export type { Chord, ChordCue, HeldKey, KeyCue, Modifier, ModifierKey } from './chord.ts';
export type { Finger, Hand } from './fingers.ts';
export { BASE_LAYER, actionName, actionOnLayer, findKeys, keyFace } from './keyboard.ts';
export type { KeyBox, KeyData, KeyFace, Keyboard } from './keyboard.ts';
export type { Action, Layer } from './keymap.ts';
export { isKeyName, keyForCode, keyInfo, keyLabel, keyName } from './keys.ts';
export type { KeyInfo, KeyName } from './keys.ts';
export { matchesLayout } from './layouts.ts';
export type { Keystroke, Layout } from './layouts.ts';
