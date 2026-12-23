import type { Trip } from '@/lib/api';

export type TripStatus = 'available' | 'full' | 'departed';

export function getTripStatus(trip: Trip): TripStatus {
  if (Date.parse(trip.departureTime) <= Date.now()) {
    return 'departed';
  }
  return trip.remainingSeats > 0 ? 'available' : 'full';
}
