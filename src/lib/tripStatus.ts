import type { Trip } from '@/lib/api';

export type TripStatus = 'available' | 'full' | 'departed';

export function hasDeparted(trip: Trip): boolean {
  return Date.parse(trip.departureTime) <= Date.now();
}

export function getTripStatus(trip: Trip): TripStatus {
  if (hasDeparted(trip)) {
    return 'departed';
  }
  return trip.remainingSeats > 0 ? 'available' : 'full';
}
