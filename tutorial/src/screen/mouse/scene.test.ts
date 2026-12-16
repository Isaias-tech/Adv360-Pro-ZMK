import { describe, expect, test } from 'vitest';
import { click, drag, meaningOf, startScene, wheel } from './scene.ts';

const scene = startScene({ action: 'drag', held: ['LALT'] });
const circle = { shape: 'circle', part: null };
const button = { shape: 'card', part: 'button' };
const none = meaningOf([]);

function place(shapes: typeof scene.shapes, id: string) {
  return shapes.find((shape) => shape.id === id);
}

describe('a drag', () => {
  test('moves the shape, whatever the zoom', () => {
    const zoomed = { ...scene, view: { x: 0, y: 0, zoom: 2 } };
    const { scene: after } = drag(zoomed, circle, { x: 20, y: 10 }, none);
    expect(place(after.shapes, 'circle')).toMatchObject({ x: 50, y: 60 });
  });

  test('with Space moves the view and no shape', () => {
    const { scene: after } = drag(scene, circle, { x: 20, y: 10 }, meaningOf(['Space']));
    expect(after.view).toMatchObject({ x: 20, y: 10 });
    expect(after.shapes).toEqual(scene.shapes);
  });

  test('with Alt leaves the shape and adds a copy', () => {
    const { scene: after } = drag(scene, circle, { x: 20, y: 10 }, meaningOf(['AltLeft']));
    expect(after.shapes).toHaveLength(scene.shapes.length + 1);
    expect(place(after.shapes, 'circle')).toEqual(place(scene.shapes, 'circle'));
    expect(after.shapes.at(-1)).toMatchObject({ x: 60, y: 65 });
  });

  test('with Shift stays on a straight line', () => {
    const { scene: after } = drag(scene, circle, { x: 20, y: 10 }, meaningOf(['ShiftLeft']));
    expect(place(after.shapes, 'circle')).toMatchObject({ x: 60, y: 55 });
  });

  test('with Alt on nothing does not count', () => {
    expect(drag(scene, null, { x: 20, y: 10 }, meaningOf(['AltLeft'])).notice).not.toBeNull();
  });

  test('on nothing and without a key counts, so that the missing key is named', () => {
    expect(drag(scene, null, { x: 20, y: 10 }, none).notice).toBeNull();
  });
});

describe('a click', () => {
  const selecting = startScene({ action: 'click', held: ['LSHFT'] });
  const shift = meaningOf(['ShiftLeft']);
  const ctrl = meaningOf(['ControlLeft']);

  test('selects one shape, and the whole card from inside it', () => {
    expect(click(selecting, button, none).scene.selected).toEqual(['card']);
  });

  test('with Shift adds to the selection, and does not count on a selected shape', () => {
    expect(click(selecting, button, shift).scene.selected).toEqual(['circle', 'card']);
    expect(click(selecting, circle, shift).notice).not.toBeNull();
  });

  test('with Ctrl selects inside the card, and does not count outside it', () => {
    expect(click(selecting, button, ctrl).scene.selected).toEqual(['button']);
    expect(click(selecting, circle, ctrl).notice).not.toBeNull();
  });
});

test('the wheel with Ctrl zooms around the pointer, and without it scrolls', () => {
  const at = { x: 100, y: 50 };
  const { view } = wheel(scene, at, -100, meaningOf(['ControlLeft']));
  expect(view.zoom).toBeGreaterThan(1);
  expect((at.x - view.x) / view.zoom).toBeCloseTo(100);
  expect(wheel(scene, at, -100, none).view).toMatchObject({ zoom: 1, y: 40 });
});
