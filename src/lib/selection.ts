import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, type Href } from 'expo-router';

import { toDateKey } from './dates';

/** The route and day whose trips are shown, as they appear in a /trips link. */
export type Selection = {
  route?: string;
  /** YYYY-MM-DD */
  date?: string;
};

const STORAGE_KEY = 'trip-selection';

export function getTripsHref({ route, date }: Selection): Href {
  return { pathname: '/trips', params: { ...(route && { route }), ...(date && { date }) } };
}

/** Remembers the selection for the next launch. Failing to is not worth interrupting anyone. */
export async function saveSelection(selection: Selection): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(selection));
  } catch {
    // The app opens on the default selection next time.
  }
}

/** The last saved selection, without its date once that day has passed. */
export async function loadSelection(now: Date): Promise<Selection> {
  try {
    const saved: unknown = JSON.parse((await AsyncStorage.getItem(STORAGE_KEY)) ?? '{}');
    const { route, date } = saved as Record<string, unknown>;
    return {
      route: typeof route === 'string' ? route : undefined,
      date: typeof date === 'string' && date >= toDateKey(now) ? date : undefined,
    };
  } catch {
    return {};
  }
}

/** Returns to the trips the pilgrim came from, or the last ones if a link opened this screen. */
export function returnToTrips() {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/');
  }
}
