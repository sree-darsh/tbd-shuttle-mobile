import { toDateKey } from '@/lib/dates';
import { formatSeats } from '@/lib/seats';

import { BookingRejectedError, NetworkError } from './errors';
import { createSeedTrips, seedRoutes } from './seed';
import type { Booking, BookingDetails, BookingRequest, Route, ShuttleApi, Trip } from './types';

export type MockShuttleApiOptions = {
  /** Probability from 0 to 1 that a call fails. Half of failed bookings are saved anyway. */
  failureRate?: number;
  minDelayMs?: number;
  maxDelayMs?: number;
  routes?: Route[];
  trips?: Trip[];
};

/** In-memory backend that is as slow and unreliable as a real mobile network. */
export class MockShuttleApi implements ShuttleApi {
  private readonly failureRate: number;
  private readonly minDelayMs: number;
  private readonly maxDelayMs: number;
  private readonly routes: Route[];
  private readonly trips: Trip[];
  private readonly bookings: Booking[] = [];

  constructor({
    failureRate = 0.2,
    minDelayMs = 200,
    maxDelayMs = 1500,
    routes = seedRoutes,
    trips = createSeedTrips(new Date()),
  }: MockShuttleApiOptions = {}) {
    this.failureRate = failureRate;
    this.minDelayMs = minDelayMs;
    this.maxDelayMs = maxDelayMs;
    this.routes = routes.map((route) => ({ ...route }));
    this.trips = trips.map((trip) => ({ ...trip }));
  }

  async getRoutes(): Promise<Route[]> {
    await this.simulateNetwork();
    return this.routes.map((route) => ({ ...route }));
  }

  async getTrips(routeId: string, date: string): Promise<Trip[]> {
    await this.simulateNetwork();
    return this.trips
      .filter(
        (trip) => trip.routeId === routeId && toDateKey(new Date(trip.departureTime)) === date
      )
      .sort((a, b) => Date.parse(a.departureTime) - Date.parse(b.departureTime))
      .map((trip) => ({ ...trip }));
  }

  async createBooking(request: BookingRequest): Promise<Booking> {
    await this.simulateDelay();
    if (!this.isCallLost()) {
      return this.saveBooking(request);
    }
    // Either the request was lost on the way, or it was handled and only the reply was lost.
    // The app cannot tell which.
    if (Math.random() < 0.5) {
      try {
        this.saveBooking(request);
      } catch {
        // The reply saying why it was refused is lost too.
      }
    }
    throw new NetworkError();
  }

  /** Not async: bookings that arrive together must not oversell a trip or repeat a request. */
  private saveBooking(request: BookingRequest): Booking {
    // Comes before every other check, because the first try may have taken the last seats.
    const existing = this.bookings.find(({ requestId }) => requestId === request.requestId);
    if (existing) {
      return { ...existing };
    }

    const trip = this.trips.find(({ id }) => id === request.tripId);
    if (!trip) {
      throw new BookingRejectedError('This trip no longer exists.');
    }
    if (Date.parse(trip.departureTime) <= Date.now()) {
      throw new BookingRejectedError('This trip has already departed.');
    }
    if (trip.remainingSeats === 0) {
      throw new BookingRejectedError('This trip is full.');
    }
    if (!Number.isInteger(request.seats) || request.seats < 1) {
      throw new BookingRejectedError('Book at least 1 seat.');
    }
    if (request.seats > trip.remainingSeats) {
      throw new BookingRejectedError(`Only ${formatSeats(trip.remainingSeats)} left on this trip.`);
    }

    const booking: Booking = { ...request, id: `BK${1001 + this.bookings.length}` };
    trip.remainingSeats -= request.seats;
    this.bookings.push(booking);
    return { ...booking };
  }

  async getBooking(phone: string): Promise<BookingDetails[]> {
    await this.simulateNetwork();
    return this.bookings
      .filter((booking) => booking.phone === phone)
      .flatMap((booking) => {
        const trip = this.trips.find(({ id }) => id === booking.tripId);
        const route = this.routes.find(({ id }) => id === trip?.routeId);
        return trip && route ? [{ ...booking, trip: { ...trip }, route: { ...route } }] : [];
      })
      .sort((a, b) => Date.parse(a.trip.departureTime) - Date.parse(b.trip.departureTime));
  }

  private async simulateNetwork(): Promise<void> {
    await this.simulateDelay();
    if (this.isCallLost()) {
      throw new NetworkError();
    }
  }

  private async simulateDelay(): Promise<void> {
    const delayMs = this.minDelayMs + Math.random() * (this.maxDelayMs - this.minDelayMs);
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }

  private isCallLost(): boolean {
    return Math.random() < this.failureRate;
  }
}
