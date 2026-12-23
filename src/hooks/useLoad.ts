import { useCallback, useEffect, useState } from 'react';

export type LoadState<T> =
  | { status: 'loading' }
  | { status: 'error'; error: unknown }
  | { status: 'success'; data: T };

/**
 * Runs `load` on mount and whenever it changes, ignoring responses that arrive
 * after a newer call has started. Memoize `load`, or it will run on every render.
 */
export function useLoad<T>(load: () => Promise<T>) {
  const [state, setState] = useState<LoadState<T>>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    load().then(
      (data) => isCurrent && setState({ status: 'success', data }),
      (error: unknown) => isCurrent && setState({ status: 'error', error })
    );
    return () => {
      isCurrent = false;
      setState({ status: 'loading' });
    };
  }, [load, attempt]);

  const reload = useCallback(() => setAttempt((current) => current + 1), []);

  return { state, reload };
}
