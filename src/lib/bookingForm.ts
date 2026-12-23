import type { BookingRequest } from '@/lib/api';
import type { Messages } from '@/lib/messages';

export type BookingFormValues = Record<'name' | 'phone' | 'seats', string>;
export type BookingFormErrors = Partial<BookingFormValues>;

/** Reduces an Indian mobile number to its 10 digits, or returns null if it is not one. */
export function normalizePhone(input: string): string | null {
  const match = /^(?:\+?91|0)?([6-9]\d{9})$/.exec(input.replace(/[\s-]/g, ''));
  return match ? match[1] : null;
}

export function validateBookingForm(
  values: BookingFormValues,
  remainingSeats: number,
  t: Messages
): BookingFormErrors {
  const errors: BookingFormErrors = {};
  const seats = values.seats.trim();

  if (!values.name.trim()) {
    errors.name = t.nameError;
  }
  if (!normalizePhone(values.phone)) {
    errors.phone = t.phoneError;
  }
  if (!/^\d+$/.test(seats) || Number(seats) < 1) {
    errors.seats = t.seatCountError;
  } else if (Number(seats) > remainingSeats) {
    errors.seats = t.notEnoughSeats(remainingSeats);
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
