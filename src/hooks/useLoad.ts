import { useCallback, useEffect, useState } from 'react';

export type LoadState<T> =
  | { status: 'loading' }
  | { status: 'error'; error: unknown }
  | { status: 'success'; data: T };

type Settled<T> = {
  load: () => Promise<T>;
  attempt: number;
  state: LoadState<T>;
};

/**
 * Runs `load` on mount and whenever it changes. Only ever returns the result of the
 * current `load`: late responses to an earlier one are ignored, and its data is gone
 * from the first render with a new one. Memoize `load`, or it will run on every render.
 */
export function useLoad<T>(load: () => Promise<T>) {
  const [settled, setSettled] = useState<Settled<T> | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    const settle = (state: LoadState<T>) => {
      if (isCurrent) {
        setSettled({ load, attempt, state });
      }
    };
    load().then(
      (data) => settle({ status: 'success', data }),
      (error: unknown) => settle({ status: 'error', error })
    );
    return () => {
      isCurrent = false;
    };
  }, [load, attempt]);

  const reload = useCallback(() => setAttempt((current) => current + 1), []);

  const isSettled = settled !== null && settled.load === load && settled.attempt === attempt;
  const state: LoadState<T> = isSettled ? settled.state : { status: 'loading' };
  return { state, reload };
}
