import { useFocusEffect } from 'expo-router';
import { createContext, use, useCallback, useRef, useState, type ReactNode } from 'react';
import { Alert } from 'react-native';

import { BookingRejectedError, useApi, type Booking } from './api';
import { getErrorMessage } from './errorMessage';
import { useLanguage } from './LanguageProvider';
import type { Messages } from './messages';

type Cancellation =
  | { status: 'pending' }
  | { status: 'cancelled' }
  | { status: 'failed'; error: unknown };

type CancellationsValue = {
  cancellations: Partial<Record<string, Cancellation>>;
  cancel: (bookingId: string) => void;
  /** Call while a booking is on screen. Returns a function that ends it. */
  watch: (bookingId: string) => () => void;
};

function getCancelError(error: unknown, t: Messages): string {
  return error instanceof BookingRejectedError ? getErrorMessage(error, t) : t.cancelUnconfirmed;
}

const CancellationsContext = createContext<CancellationsValue | null>(null);

/**
 * Keeps track of cancellations above the screens. A pilgrim can leave My bookings while one is
 * still being sent, and must hear about it if it fails.
 */
export function CancellationsProvider({ children }: { children: ReactNode }) {
  const api = useApi();
  const { t } = useLanguage();
  const [cancellations, setCancellations] = useState<CancellationsValue['cancellations']>({});
  const inFlight = useRef(new Set<string>());
  const watched = useRef(new Set<string>());

  const cancel = useCallback(
    async (bookingId: string) => {
      if (inFlight.current.has(bookingId)) {
        return;
      }
      const update = (cancellation: Cancellation) =>
        setCancellations((current) => ({ ...current, [bookingId]: cancellation }));

      inFlight.current.add(bookingId);
      update({ status: 'pending' });
      try {
        await api.cancelBooking(bookingId);
        update({ status: 'cancelled' });
      } catch (error) {
        update({ status: 'failed', error });
        if (!watched.current.has(bookingId)) {
          Alert.alert(t.cancelFailed(bookingId), getCancelError(error, t));
        }
      }
      inFlight.current.delete(bookingId);
    },
    [api, t]
  );

  const watch = useCallback((bookingId: string) => {
    watched.current.add(bookingId);
    return () => {
      watched.current.delete(bookingId);
    };
  }, []);

  return (
    <CancellationsContext value={{ cancellations, cancel, watch }}>{children}</CancellationsContext>
  );
}

/** The booking's status, already cancelled while the server is still being asked. */
export function useCancellation(booking: Booking) {
  const value = use(CancellationsContext);
  if (!value) {
    throw new Error('useCancellation needs a CancellationsProvider above it.');
  }
  const { t } = useLanguage();
  const { cancellations, cancel, watch } = value;
  const cancellation = cancellations[booking.id];
  useFocusEffect(useCallback(() => watch(booking.id), [watch, booking.id]));

  const isCancelled =
    booking.status === 'cancelled' ||
    cancellation?.status === 'pending' ||
    cancellation?.status === 'cancelled';
  return {
    isCancelled,
    error: !isCancelled && cancellation?.status === 'failed' ? getCancelError(cancellation.error, t) : null,
    cancel: () => cancel(booking.id),
  };
}
