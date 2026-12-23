import { createContext, use, useCallback, type ReactNode } from 'react';

import { useLoad, type LoadState } from '@/hooks/useLoad';

import { useApi, type Route } from './api';

type RoutesValue = { state: LoadState<Route[]>; reload: () => void };

const RoutesContext = createContext<RoutesValue | null>(null);

/** Loads the routes once for the whole app, because every selection opens a new trips screen. */
export function RoutesProvider({ children }: { children: ReactNode }) {
  const api = useApi();
  const value = useLoad(useCallback(() => api.getRoutes(), [api]));
  return <RoutesContext value={value}>{children}</RoutesContext>;
}

export function useRoutes(): RoutesValue {
  const value = use(RoutesContext);
  if (!value) {
    throw new Error('useRoutes needs a RoutesProvider above it.');
  }
  return value;
}
