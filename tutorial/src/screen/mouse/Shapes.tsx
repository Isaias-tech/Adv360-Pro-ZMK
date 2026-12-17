import type { Scene, Shape } from './scene.ts';
import styles from './MousePractice.module.css';

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

const BOXES: Record<Shape['kind'], Box> = {
  circle: { x: 0, y: 0, width: 120, height: 120 },
  square: { x: 0, y: 0, width: 120, height: 120 },
  card: { x: 0, y: 0, width: 210, height: 200 },
};
const PICTURE: Box = { x: 20, y: 20, width: 170, height: 90 };
const BUTTON: Box = { x: 20, y: 134, width: 170, height: 46 };
const PARTS: Record<string, Box> = { picture: PICTURE, button: BUTTON };

const CORNER_SIZE = 9;

/** An outline and four corners that stay as thick at every zoom. */
function Selection({ box: { x, y, width, height }, zoom }: { box: Box; zoom: number }) {
  const size = CORNER_SIZE / zoom;
  const corners = [
    { x, y },
    { x: x + width, y },
    { x, y: y + height },
    { x: x + width, y: y + height },
  ];
  return (
    <g className={styles.selection}>
      <rect className={styles.outline} x={x} y={y} width={width} height={height} />
      {corners.map((corner, index) => (
        <rect key={index} x={corner.x - size / 2} y={corner.y - size / 2} width={size} height={size} />
      ))}
    </g>
  );
}

function Name({ box, children }: { box: Box; children: string }) {
  return (
    <text className={styles.name} x={box.x + box.width / 2} y={box.y + box.height / 2}>
      {children}
    </text>
  );
}

function ShapeBody({ kind }: Pick<Shape, 'kind'>) {
  const box = BOXES[kind];
  switch (kind) {
    case 'circle':
      return (
        <>
          <circle className={styles.solid} cx={60} cy={60} r={60} />
          <Name box={box}>circle</Name>
        </>
      );
    case 'square':
      return (
        <>
          <rect className={styles.solid} {...box} />
          <Name box={box}>square</Name>
        </>
      );
    case 'card':
      return (
        <>
          <rect className={styles.card} {...box} rx={6} />
          <g data-part="picture">
            <rect className={styles.solid} {...PICTURE} />
            <Name box={PICTURE}>picture</Name>
          </g>
          <g data-part="button">
            <rect className={styles.cardButton} {...BUTTON} rx={4} />
            <Name box={BUTTON}>button</Name>
          </g>
        </>
      );
  }
}

/** All of the shape, or the part of it that is selected. */
function selectedBox({ id, kind }: Shape, selected: readonly string[]): Box | undefined {
  if (selected.includes(id)) {
    return BOXES[kind];
  }
  const part = kind === 'card' ? selected.find((each) => each in PARTS) : undefined;
  return part ? PARTS[part] : undefined;
}

export function Shapes({ scene: { view, shapes, selected } }: { scene: Scene }) {
  return (
    <g style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})` }}>
      {shapes.map((shape) => {
        const box = selectedBox(shape, selected);
        return (
          <g
            key={shape.id}
            data-shape={shape.id}
            style={{ transform: `translate(${shape.x}px, ${shape.y}px)` }}
          >
            <ShapeBody kind={shape.kind} />
            {box && <Selection box={box} zoom={view.zoom} />}
          </g>
        );
      })}
    </g>
  );
}
