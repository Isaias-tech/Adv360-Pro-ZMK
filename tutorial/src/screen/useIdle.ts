import { useEffect, useState } from 'react';

/** True once `activity` has stayed the same for this long. Null turns it off. */
export function useIdle(activity: string | null, milliseconds: number): boolean {
  const [idleActivity, setIdleActivity] = useState<string | null>(null);

  useEffect(() => {
    if (activity === null) {
      return;
    }
    const timer = setTimeout(() => setIdleActivity(activity), milliseconds);
    return () => clearTimeout(timer);
  }, [activity, milliseconds]);

  return activity !== null && idleActivity === activity;
}
