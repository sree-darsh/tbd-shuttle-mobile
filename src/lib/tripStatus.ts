import type { Trip } from '@/lib/api';

export type TripStatus = 'available' | 'full' | 'departed';

export const DEPARTED_CANCEL_REASON =
  'This trip has already departed, so the booking can no longer be cancelled.';

export function hasDeparted(trip: Trip): boolean {
  return Date.parse(trip.departureTime) <= Date.now();
}

export function getTripStatus(trip: Trip): TripStatus {
  if (hasDeparted(trip)) {
    return 'departed';
  }
  return trip.remainingSeats > 0 ? 'available' : 'full';
}
