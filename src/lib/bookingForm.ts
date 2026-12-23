import type { BookingRequest } from '@/lib/api';
import { formatSeats } from '@/lib/seats';

export type BookingFormValues = Record<'name' | 'phone' | 'seats', string>;
export type BookingFormErrors = Partial<BookingFormValues>;

export const PHONE_ERROR = 'Enter a valid 10-digit mobile number.';

/** Reduces an Indian mobile number to its 10 digits, or returns null if it is not one. */
export function normalizePhone(input: string): string | null {
  const match = /^(?:\+?91|0)?([6-9]\d{9})$/.exec(input.replace(/[\s-]/g, ''));
  return match ? match[1] : null;
}

export function validateBookingForm(
  values: BookingFormValues,
  remainingSeats: number
): BookingFormErrors {
  const errors: BookingFormErrors = {};
  const seats = values.seats.trim();

  if (!values.name.trim()) {
    errors.name = 'Enter the pilgrim’s name.';
  }
  if (!normalizePhone(values.phone)) {
    errors.phone = PHONE_ERROR;
  }
  if (!/^\d+$/.test(seats) || Number(seats) < 1) {
    errors.seats = 'Enter how many seats you need, 1 or more.';
  } else if (Number(seats) > remainingSeats) {
    errors.seats = `Only ${formatSeats(remainingSeats)} left on this trip.`;
  }
  return errors;
}

/** Call only with values that passed `validateBookingForm`. */
export function toBookingRequest(
  requestId: string,
  tripId: string,
  values: BookingFormValues
): BookingRequest {
  return {
    requestId,
    tripId,
    name: values.name.trim(),
    phone: normalizePhone(values.phone) ?? values.phone,
    seats: Number(values.seats),
  };
}
