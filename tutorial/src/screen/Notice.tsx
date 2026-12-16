import type { ReactNode } from 'react';
import styles from './Notice.module.css';

export function Notice({ children }: { children: ReactNode }) {
  return (
    <div className={styles.notice} role="status">
      {children}
    </div>
  );
}

export function CannotSaveNotice() {
  return (
    <Notice>
      <p>
        Chrome is not letting this page save. You can go on, but your progress will be lost when you
        close the tab. Check that site data is allowed for localhost.
      </p>
    </Notice>
  );
}
