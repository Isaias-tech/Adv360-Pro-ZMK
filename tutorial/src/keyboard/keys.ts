import type { Computer } from '../computer/computer.ts';

export interface KeyInfo {
  /** The browser's `KeyboardEvent.code`. */
  code: string;
  /** Short enough for the key itself. What a key types is in `layouts.ts`. */
  label: string;
  /** For a sentence, where it differs from the label. */
  name?: string;
}

/** Every key the tutorial knows, by the name the firmware gives it in the keymap. */
export const KEYS = {
  A: { code: 'KeyA', label: 'A' },
  B: { code: 'KeyB', label: 'B' },
  C: { code: 'KeyC', label: 'C' },
  D: { code: 'KeyD', label: 'D' },
  E: { code: 'KeyE', label: 'E' },
  F: { code: 'KeyF', label: 'F' },
  G: { code: 'KeyG', label: 'G' },
  H: { code: 'KeyH', label: 'H' },
  I: { code: 'KeyI', label: 'I' },
  J: { code: 'KeyJ', label: 'J' },
  K: { code: 'KeyK', label: 'K' },
  L: { code: 'KeyL', label: 'L' },
  M: { code: 'KeyM', label: 'M' },
  N: { code: 'KeyN', label: 'N' },
  O: { code: 'KeyO', label: 'O' },
  P: { code: 'KeyP', label: 'P' },
  Q: { code: 'KeyQ', label: 'Q' },
  R: { code: 'KeyR', label: 'R' },
  S: { code: 'KeyS', label: 'S' },
  T: { code: 'KeyT', label: 'T' },
  U: { code: 'KeyU', label: 'U' },
  V: { code: 'KeyV', label: 'V' },
  W: { code: 'KeyW', label: 'W' },
  X: { code: 'KeyX', label: 'X' },
  Y: { code: 'KeyY', label: 'Y' },
  Z: { code: 'KeyZ', label: 'Z' },
  N0: { code: 'Digit0', label: '0' },
  N1: { code: 'Digit1', label: '1' },
  N2: { code: 'Digit2', label: '2' },
  N3: { code: 'Digit3', label: '3' },
  N4: { code: 'Digit4', label: '4' },
  N5: { code: 'Digit5', label: '5' },
  N6: { code: 'Digit6', label: '6' },
  N7: { code: 'Digit7', label: '7' },
  N8: { code: 'Digit8', label: '8' },
  N9: { code: 'Digit9', label: '9' },
  EQUAL: { code: 'Equal', label: '=' },
  MINUS: { code: 'Minus', label: '-' },
  BSLH: { code: 'Backslash', label: '\\' },
  SEMI: { code: 'Semicolon', label: ';' },
  SQT: { code: 'Quote', label: "'" },
  GRAVE: { code: 'Backquote', label: '`' },
  COMMA: { code: 'Comma', label: ',' },
  DOT: { code: 'Period', label: '.' },
  FSLH: { code: 'Slash', label: '/' },
  LBKT: { code: 'BracketLeft', label: '[' },
  RBKT: { code: 'BracketRight', label: ']' },
  SPACE: { code: 'Space', label: 'Space' },
  ENTER: { code: 'Enter', label: 'Enter' },
  TAB: { code: 'Tab', label: 'Tab' },
  ESC: { code: 'Escape', label: 'Esc' },
  BSPC: { code: 'Backspace', label: 'Bksp', name: 'Backspace' },
  DEL: { code: 'Delete', label: 'Del' },
  CAPS: { code: 'CapsLock', label: 'Caps' },
  HOME: { code: 'Home', label: 'Home' },
  END: { code: 'End', label: 'End' },
  PG_UP: { code: 'PageUp', label: 'PgUp', name: 'Page Up' },
  PG_DN: { code: 'PageDown', label: 'PgDn', name: 'Page Down' },
  LEFT: { code: 'ArrowLeft', label: '←', name: 'Left' },
  RIGHT: { code: 'ArrowRight', label: '→', name: 'Right' },
  UP: { code: 'ArrowUp', label: '↑', name: 'Up' },
  DOWN: { code: 'ArrowDown', label: '↓', name: 'Down' },
  LCTRL: { code: 'ControlLeft', label: 'Ctrl' },
  RCTRL: { code: 'ControlRight', label: 'Ctrl' },
  LSHFT: { code: 'ShiftLeft', label: 'Shift' },
  RSHFT: { code: 'ShiftRight', label: 'Shift' },
  LALT: { code: 'AltLeft', label: 'Alt' },
  LGUI: { code: 'MetaLeft', label: 'Win' },
  F1: { code: 'F1', label: 'F1' },
  F2: { code: 'F2', label: 'F2' },
  F3: { code: 'F3', label: 'F3' },
  F4: { code: 'F4', label: 'F4' },
  F5: { code: 'F5', label: 'F5' },
  F6: { code: 'F6', label: 'F6' },
  F7: { code: 'F7', label: 'F7' },
  F8: { code: 'F8', label: 'F8' },
  F9: { code: 'F9', label: 'F9' },
  F10: { code: 'F10', label: 'F10' },
  F11: { code: 'F11', label: 'F11' },
  F12: { code: 'F12', label: 'F12' },
  KP_N0: { code: 'Numpad0', label: '0', name: 'Keypad 0' },
  KP_N1: { code: 'Numpad1', label: '1', name: 'Keypad 1' },
  KP_N2: { code: 'Numpad2', label: '2', name: 'Keypad 2' },
  KP_N3: { code: 'Numpad3', label: '3', name: 'Keypad 3' },
  KP_N4: { code: 'Numpad4', label: '4', name: 'Keypad 4' },
  KP_N5: { code: 'Numpad5', label: '5', name: 'Keypad 5' },
  KP_N6: { code: 'Numpad6', label: '6', name: 'Keypad 6' },
  KP_N7: { code: 'Numpad7', label: '7', name: 'Keypad 7' },
  KP_N8: { code: 'Numpad8', label: '8', name: 'Keypad 8' },
  KP_N9: { code: 'Numpad9', label: '9', name: 'Keypad 9' },
  KP_NUM: { code: 'NumLock', label: 'Num', name: 'Num Lock' },
  KP_EQUAL: { code: 'NumpadEqual', label: '=', name: 'Keypad =' },
  KP_DIVIDE: { code: 'NumpadDivide', label: '/', name: 'Keypad /' },
  KP_MULTIPLY: { code: 'NumpadMultiply', label: '*', name: 'Keypad *' },
  KP_MINUS: { code: 'NumpadSubtract', label: '-', name: 'Keypad -' },
  KP_PLUS: { code: 'NumpadAdd', label: '+', name: 'Keypad +' },
  KP_ENTER: { code: 'NumpadEnter', label: 'Enter', name: 'Keypad Enter' },
  KP_DOT: { code: 'NumpadDecimal', label: '.', name: 'Keypad .' },
} as const satisfies Record<string, KeyInfo>;

export type KeyName = keyof typeof KEYS;

/** The keys that have another name on a Mac. `Control` is too long for the key itself. */
const MAC_NAMES: Partial<Record<KeyName, Pick<KeyInfo, 'label' | 'name'>>> = {
  LCTRL: { label: 'Ctrl', name: 'Control' },
  RCTRL: { label: 'Ctrl', name: 'Control' },
  LALT: { label: 'Option' },
  LGUI: { label: 'Cmd' },
};

export const KEY_NAMES = Object.keys(KEYS) as KeyName[];

const NAME_BY_CODE = new Map<string, KeyName>(KEY_NAMES.map((name) => [KEYS[name].code, name]));

export function isKeyName(name: string): name is KeyName {
  return Object.hasOwn(KEYS, name);
}

function namesOn(computer: Computer, key: KeyName): Pick<KeyInfo, 'label' | 'name'> {
  return (computer === 'mac' ? MAC_NAMES[key] : undefined) ?? keyInfo(key);
}

/** How a sentence names a key, such as "Page Up". */
export function keyName(key: KeyName, computer: Computer): string {
  const { name, label } = namesOn(computer, key);
  return name ?? label;
}

/** What the drawing prints on a key, such as "PgUp". */
export function keyLabel(key: KeyName, computer: Computer): string {
  return namesOn(computer, key).label;
}

export function keyInfo(name: KeyName): KeyInfo {
  return KEYS[name];
}

/** The key that sends this `KeyboardEvent.code`, or null for one this keyboard does not have. */
export function keyForCode(code: string): KeyName | null {
  return NAME_BY_CODE.get(code) ?? null;
}
