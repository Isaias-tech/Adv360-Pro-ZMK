import info from '../../../../config/info.json';
import { buildKeyboard } from '../keyboard.ts';
import keymapText from './adv360.keymap?raw';

/**
 * A fixed copy of the keymap, for tests of the code only. A change in the real keymap then fails
 * the tests of the lessons it makes wrong, and no others.
 */
export const fixtureKeymap = keymapText;
export const fixtureGeometry = info.layouts.LAYOUT.layout;
export const fixtureKeyboard = buildKeyboard(fixtureKeymap, fixtureGeometry);
