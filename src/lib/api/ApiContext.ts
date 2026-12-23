import { createContext, use } from 'react';

import { MockShuttleApi } from './MockShuttleApi';
import type { ShuttleApi } from './types';

/** Defaults to the app's shared mock; tests provide their own instance. */
export const ApiContext = createContext<ShuttleApi>(new MockShuttleApi());

export function useApi(): ShuttleApi {
  return use(ApiContext);
}
