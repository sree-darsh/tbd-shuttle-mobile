import { getUpcomingDays, toDateKey } from '@/lib/dates';

import type { Route, Trip } from './types';

export const SEEDED_DAYS = 7;

export const seedRoutes: Route[] = [
  { id: 'nilakkal-pamba', origin: 'Nilakkal', destination: 'Pamba' },
  { id: 'pamba-nilakkal', origin: 'Pamba', destination: 'Nilakkal' },
  { id: 'erumeli-pamba', origin: 'Erumeli', destination: 'Pamba' },
];

// The midnight trip means today always has a trip that has already departed.
const timetable = [
  { hour: 0, minute: 0, remainingSeats: 12 },
  { hour: 5, minute: 30, remainingSeats: 25 },
  { hour: 8, minute: 0, remainingSeats: 0 },
  { hour: 11, minute: 0, remainingSeats: 10 },
  { hour: 14, minute: 30, remainingSeats: 3 },
  { hour: 18, minute: 0, remainingSeats: 0 },
  { hour: 21, minute: 0, remainingSeats: 40 },
  { hour: 23, minute: 30, remainingSeats: 18 },
];

export function createSeedTrips(now: Date): Trip[] {
  return seedRoutes.flatMap((route) =>
    getUpcomingDays(now, SEEDED_DAYS).flatMap((day) =>
      timetable.map(({ hour, minute, remainingSeats }) => {
        const departure = new Date(day);
        departure.setHours(hour, minute);
        return {
          id: `${route.id}_${toDateKey(day)}_${hour}-${minute}`,
          routeId: route.id,
          departureTime: departure.toISOString(),
          seatCapacity: 40,
          remainingSeats,
        };
      })
    )
  );
}
