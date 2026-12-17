import { isKeyName } from './keys.ts';
import type { KeyName } from './keys.ts';

export const KEYMAP_FILE = 'config/adv360.keymap';

/** What a key does on one layer. */
export type Action =
  | { kind: 'key'; key: KeyName }
  | { kind: 'hold-layer'; layer: number }
  | { kind: 'toggle-layer'; layer: number }
  /** Does what the layer below does. */
  | { kind: 'transparent' }
  | { kind: 'nothing' }
  /** Anything the tutorial does not know, as written in the keymap. */
  | { kind: 'other'; raw: string };

export interface Layer {
  /** The number the keymap uses for it, as in `&mo 3`. */
  number: number;
  /** The node's name in the keymap, such as `keypad`. */
  id: string;
  /** The short name for a key, such as `Kp`. */
  name: string;
}

export interface ParsedLayer extends Layer {
  actions: Action[];
}

/** A devicetree node: `name { properties; child { ... }; };` */
interface Node {
  name: string;
  properties: string;
  children: Node[];
}

const TEXT_OR_COMMENT = /"(?:[^"\\]|\\.)*"|\/\*[\s\S]*?\*\/|\/\/.*/g;
const TEXT_BRACE_OR_OTHER = /"(?:[^"\\]|\\.)*"|[{}]|[^"{}]+|"/g;

function removeComments(text: string): string {
  return text.replace(TEXT_OR_COMMENT, (match) => (match.startsWith('"') ? match : ' '));
}

function parseNodes(text: string): Node {
  const root: Node = { name: '', properties: '', children: [] };
  const open = [root];

  for (const [token] of removeComments(text).matchAll(TEXT_BRACE_OR_OTHER)) {
    const current = open.at(-1)!;
    if (token === '{') {
      const name = /([^\s;:]+)\s*$/.exec(current.properties)?.[1] ?? '';
      const child: Node = { name, properties: '', children: [] };
      current.children.push(child);
      open.push(child);
    } else if (token === '}') {
      if (open.length === 1) {
        throw new Error(`${KEYMAP_FILE} has a closing brace too many.`);
      }
      open.pop();
    } else {
      current.properties += token;
    }
  }

  if (open.length > 1) {
    throw new Error(`${KEYMAP_FILE} has a closing brace missing.`);
  }
  return root;
}

function textProperty(node: Node, name: string): string | undefined {
  return new RegExp(`(?:^|[\\s;])${name}\\s*=\\s*"([^"]*)"`).exec(node.properties)?.[1];
}

function findKeymap(node: Node): Node | undefined {
  if (textProperty(node, 'compatible') === 'zmk,keymap') {
    return node;
  }
  for (const child of node.children) {
    const found = findKeymap(child);
    if (found) {
      return found;
    }
  }
  return undefined;
}

/** One binding, such as `&kp A`. */
export function parseAction(raw: string): Action {
  const [behavior, parameter = '', ...rest] = raw.split(' ');
  if (raw === '&trans') {
    return { kind: 'transparent' };
  }
  if (raw === '&none') {
    return { kind: 'nothing' };
  }
  if (behavior === '&kp' && isKeyName(parameter) && rest.length === 0) {
    return { kind: 'key', key: parameter };
  }
  if (behavior === '&mo' && /^\d+$/.test(parameter)) {
    return { kind: 'hold-layer', layer: Number(parameter) };
  }
  if (behavior === '&tog' && /^\d+$/.test(parameter)) {
    return { kind: 'toggle-layer', layer: Number(parameter) };
  }
  return { kind: 'other', raw };
}

function parseActions(layer: Node): Action[] {
  const bindings = /(?:^|[\s;])bindings\s*=([^;]*)/.exec(layer.properties)?.[1] ?? '';
  return bindings
    .replace(/[<>,]/g, ' ')
    .split(/(?=&)/)
    .map((binding) => binding.trim().replace(/\s+/g, ' '))
    .filter((binding) => binding !== '')
    .map(parseAction);
}

/** Reads the layers of a ZMK keymap. Layers kept as reserved are left out. */
export function parseKeymap(text: string): ParsedLayer[] {
  const keymap = findKeymap(parseNodes(text));
  if (!keymap) {
    throw new Error(`${KEYMAP_FILE} has no keymap (a node with compatible = "zmk,keymap").`);
  }

  const layers = keymap.children
    .map((node, number) => ({ node, number }))
    .filter(({ node }) => textProperty(node, 'status') !== 'reserved')
    .map(({ node, number }) => ({
      number,
      id: node.name,
      name: textProperty(node, 'display-name') ?? node.name,
      actions: parseActions(node),
    }));

  if (layers.length === 0) {
    throw new Error(`${KEYMAP_FILE} has no layer in its keymap.`);
  }
  return layers;
}
