export type Route = {
  /** Short code that also identifies the route in shared links, so it must not change. */
  id: string;
  origin: string;
  destination: string;
};

export type Trip = {
  id: string;
  routeId: string;
  /** ISO 8601 timestamp. */
  departureTime: string;
  seatCapacity: number;
  remainingSeats: number;
};

export type BookingRequest = {
  /** Unique to one booking. Send the same one again to retry without booking twice. */
  requestId: string;
  tripId: string;
  name: string;
  phone: string;
  seats: number;
};

export type BookingStatus = 'confirmed' | 'cancelled';

export type Booking = BookingRequest & {
  id: string;
  status: BookingStatus;
};

export type BookingDetails = Booking & {
  trip: Trip;
  route: Route;
};

export interface ShuttleApi {
  getRoutes(): Promise<Route[]>;
  /** `date` is a calendar day in India as YYYY-MM-DD. */
  getTrips(routeId: string, date: string): Promise<Trip[]>;
  /** Repeating a `requestId` that was already booked returns that booking, unchanged. */
  createBooking(request: BookingRequest): Promise<Booking>;
  /** Every booking made with this phone number, earliest departure first. */
  getBooking(phone: string): Promise<BookingDetails[]>;
  /** Gives the seats back. Safe to repeat: a cancelled booking is returned unchanged. */
  cancelBooking(bookingId: string): Promise<Booking>;
}
