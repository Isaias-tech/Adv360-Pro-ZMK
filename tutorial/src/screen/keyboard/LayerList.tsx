import { keyboard } from '../../keyboard/index.ts';
import styles from './LayerList.module.css';

interface Props {
  layer: number;
  onChange: ((layer: number) => void) | undefined;
}

const FULL_NAMES: Record<string, string> = { Kp: 'Keypad' };

/** Which layer is drawn. With `onChange`, also the way to look at another one. */
export function LayerList({ layer, onChange }: Props) {
  const rows = keyboard.layers.map(({ number, name }) => ({
    number,
    name: FULL_NAMES[name] ?? name,
  }));

  if (!onChange) {
    return (
      <ul className={styles.list} aria-hidden="true">
        {rows.map(({ number, name }) => (
          <li key={number} className={styles.row} data-current={number === layer || undefined}>
            {name}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <fieldset className={styles.list}>
      <legend className={styles.legend}>Look at a layer</legend>
      {rows.map(({ number, name }) => (
        <label key={number} className={styles.row} data-current={number === layer || undefined}>
          <input
            className="visually-hidden"
            type="radio"
            name="layer"
            checked={number === layer}
            onChange={() => onChange(number)}
          />
          {name}
        </label>
      ))}
    </fieldset>
  );
}
