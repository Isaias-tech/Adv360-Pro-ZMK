import type { Computer } from '../computer/computer.ts';
import { FINGERS } from './fingers.ts';
import type { Finger, Hand } from './fingers.ts';
import { KEYMAP_FILE, parseKeymap } from './keymap.ts';
import type { Action, Layer } from './keymap.ts';
import { keyLabel, keyName } from './keys.ts';
import type { KeyName } from './keys.ts';
import { signsOnKey } from './layouts.ts';
import type { Layout } from './layouts.ts';
import { placeInWords } from './places.ts';

/** One entry of `config/info.json`. Its labels are out of date and are not used. */
export interface GeometryEntry {
  x: number;
  y: number;
  w?: number;
  h?: number;
  r?: number;
  rx?: number;
  ry?: number;
}

/** Where a key is, in key widths. It is turned by `rotation` degrees around its rotation point. */
export interface KeyBox {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  rotationX: number;
  rotationY: number;
}

export interface KeyData {
  /** Place in the keymap's order, from 0 to 75. */
  position: number;
  box: KeyBox;
  hand: Hand;
  finger: Finger;
  /** Where it is, in words, such as "near large key" or "above Enter". */
  place: string;
  /** By layer number. Use `actionOnLayer` to look through a transparent key. */
  actions: Record<number, Action>;
}

export interface Keyboard {
  layers: Layer[];
  keys: KeyData[];
}

export const BASE_LAYER = 0;

const KEY_COUNT = FINGERS.length;

function boxOf(entry: GeometryEntry): KeyBox {
  return {
    x: entry.x,
    y: entry.y,
    width: entry.w ?? 1,
    height: entry.h ?? 1,
    rotation: entry.r ?? 0,
    rotationX: entry.rx ?? 0,
    rotationY: entry.ry ?? 0,
  };
}

/** Joins the keymap, the geometry and the finger table, which list the keys in the same order. */
export function buildKeyboard(keymapText: string, geometry: readonly GeometryEntry[]): Keyboard {
  const parsedLayers = parseKeymap(keymapText);

  if (geometry.length !== KEY_COUNT) {
    throw new Error(
      `config/info.json has ${geometry.length} key positions, but the keyboard has ${KEY_COUNT} keys.`,
    );
  }
  for (const layer of parsedLayers) {
    if (layer.actions.length !== KEY_COUNT) {
      throw new Error(
        `Layer "${layer.name}" in ${KEYMAP_FILE} has ${layer.actions.length} bindings, ` +
          `but the keyboard has ${KEY_COUNT} keys.`,
      );
    }
  }

  // Only "above Del" and "above Enter" use it, and those keys have one name on every computer.
  const nameAt = (position: number) =>
    actionName(parsedLayers[BASE_LAYER]!.actions[position]!, parsedLayers, 'windows');

  const keys = geometry.map((entry, position) => ({
    position,
    box: boxOf(entry),
    ...FINGERS[position]!,
    place: placeInWords(position, nameAt),
    actions: Object.fromEntries(
      parsedLayers.map((layer) => [layer.number, layer.actions[position]!]),
    ),
  }));

  return { layers: parsedLayers.map(({ number, id, name }) => ({ number, id, name })), keys };
}

/** What a key does while a layer is on, looking through a transparent key to the base layer. */
export function actionOnLayer(key: KeyData, layer: number): Action {
  const action = key.actions[layer] ?? { kind: 'transparent' };
  if (action.kind === 'transparent' && layer !== BASE_LAYER) {
    return actionOnLayer(key, BASE_LAYER);
  }
  return action;
}

/** The keys that send `name` on this layer itself, not through a transparent key. */
export function findKeys(keyboard: Keyboard, name: KeyName, layer: number): KeyData[] {
  return keyboard.keys.filter((key) => {
    const action = key.actions[layer];
    return action?.kind === 'key' && action.key === name;
  });
}

function layerName(number: number, layers: readonly Layer[]): string {
  return layers.find((layer) => layer.number === number)?.name ?? `Layer ${number}`;
}

/** Names for bindings that are not keys. Any other is shown as its raw text. */
const BINDING_NAMES: Record<string, string> = {
  '&macro_ver': 'Version',
  '&bootloader': 'Boot',
  '&studio_unlock': 'Studio',
  '&bt BT_CLR': 'BT clear',
  '&bt BT_SEL 0': 'BT 1',
  '&bt BT_SEL 1': 'BT 2',
  '&bt BT_SEL 2': 'BT 3',
  '&bt BT_SEL 3': 'BT 4',
  '&bt BT_SEL 4': 'BT 5',
};

/** How a sentence names what a key does; empty for a key that does nothing. */
export function actionName(
  action: Action,
  layers: readonly Layer[],
  computer: Computer,
): string {
  switch (action.kind) {
    case 'key':
      return keyName(action.key, computer);
    case 'hold-layer':
    case 'toggle-layer':
      return layerName(action.layer, layers);
    case 'transparent':
    case 'nothing':
      return '';
    case 'other':
      return BINDING_NAMES[action.raw] ?? action.raw;
  }
}

/** What to draw on a key while a layer is on. */
export interface KeyFace {
  action: Action;
  /** Empty for a key that does nothing. An unknown binding is shown as its raw text. */
  label: string;
  /** The sign it types with Shift, when that is not just the capital. */
  shiftedLabel: string | null;
  /** It can cut the connection or stop the keyboard: bootloader, Bluetooth, Studio. */
  neverPress: boolean;
}

const DANGEROUS_BEHAVIORS = ['&bootloader', '&bt', '&studio_unlock'];

export function keyFace(
  keyboard: Keyboard,
  key: KeyData,
  layer: number,
  computer: Computer,
  layout: Layout = 'us',
): KeyFace {
  const action = actionOnLayer(key, layer);
  if (action.kind === 'key') {
    const signs = signsOnKey(action.key, layout);
    return {
      action,
      label: signs?.label ?? keyLabel(action.key, computer),
      shiftedLabel: signs?.shiftedLabel ?? null,
      neverPress: false,
    };
  }
  const neverPress =
    action.kind === 'other' && DANGEROUS_BEHAVIORS.includes(action.raw.split(' ')[0] ?? '');
  const label = actionName(action, keyboard.layers, computer);
  return { action, label, shiftedLabel: null, neverPress };
}
