import { describe, expect, test } from 'vitest';
import { parseKeymap } from './keymap.ts';

function keymapWith(layers: string): string {
  return `/ { behaviors { x: x { bindings = <&kp>, <&kp>; }; };
    keymap { compatible = "zmk,keymap"; ${layers} }; };`;
}

function actionsOf(bindings: string) {
  const [layer] = parseKeymap(keymapWith(`base { bindings = <${bindings}>; };`));
  return layer?.actions;
}

describe('parseKeymap', () => {
  test('reads a key, a held layer, a toggled layer, a transparent and an empty key', () => {
    expect(actionsOf('&kp EQUAL &mo 3 &tog 1 &trans &none')).toEqual([
      { kind: 'key', key: 'EQUAL' },
      { kind: 'hold-layer', layer: 3 },
      { kind: 'toggle-layer', layer: 1 },
      { kind: 'transparent' },
      { kind: 'nothing' },
    ]);
  });

  test.each(['&bt BT_SEL 0', '&kp LC(Z)', '&kp NOT_A_KEY', '&kp toString', '&mo FN', '&macro_ver'])(
    'keeps an unknown binding as its raw text: %s',
    (raw) => {
      expect(actionsOf(`&kp A ${raw} &kp B`)?.[1]).toEqual({ kind: 'other', raw });
    },
  );

  test('names a layer by its display name, or by its node without one', () => {
    const layers = parseKeymap(
      keymapWith('one { display-name = "Base"; bindings = <&none>; }; two { bindings = <&none>; };'),
    );
    expect(layers.map((layer) => layer.name)).toEqual(['Base', 'two']);
  });

  test('skips a reserved layer and keeps the numbers of the others', () => {
    const layers = parseKeymap(
      keymapWith('a { bindings = <&none>; }; b { status = "reserved"; }; c { bindings = <&none>; };'),
    );
    expect(layers.map((layer) => layer.number)).toEqual([0, 2]);
  });

  test('ignores comments, and braces inside a text', () => {
    const layers = parseKeymap(
      keymapWith('a { // } \n /* bindings = <&kp B>; */ display-name = "{//"; bindings = <&kp A>; };'),
    );
    expect(layers).toEqual([{ number: 0, id: 'a', name: '{//', actions: [{ kind: 'key', key: 'A' }] }]);
  });

  test('reads bindings split over Windows lines', () => {
    expect(actionsOf('&kp A\r\n  &kp B\r\n')).toHaveLength(2);
  });

  test.each([
    ['', /no keymap/],
    ['/ { keymap { compatible = "zmk,keymap"; };  };', /no layer/],
    ['/ { keymap { compatible = "zmk,keymap"; a { ', /closing brace/],
  ])('says what is wrong with a file it cannot read: %s', (text, message) => {
    expect(() => parseKeymap(text)).toThrow(message);
  });
});
