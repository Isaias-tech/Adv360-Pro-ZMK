import { COMPUTERS, SYSTEM_NAMES } from '../computer/computer.ts';
import styles from './ComputerSwitch.module.css';
import { useComputer } from './useComputer.ts';

/** Chooses the computer whose keys and shortcuts the lessons teach. */
export function ComputerSwitch() {
  const { computer, chooseComputer } = useComputer();

  return (
    <fieldset className={styles.switch}>
      <legend className="visually-hidden">Computer</legend>
      {COMPUTERS.map((each) => (
        <label
          key={each}
          className={`button-secondary ${styles.choice}`}
          data-current={each === computer || undefined}
        >
          <input
            className="visually-hidden"
            type="radio"
            name="computer"
            checked={each === computer}
            onChange={() => chooseComputer(each)}
          />
          {SYSTEM_NAMES[each]}
        </label>
      ))}
    </fieldset>
  );
}
