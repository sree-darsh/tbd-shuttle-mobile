/**
 * No reply arrived. The server may still have handled the call, so only retry a booking
 * with the same `requestId`. Cancelling can always be repeated.
 */
export class NetworkError extends Error {
  constructor() {
    super('No reply from the shuttle service.');
    this.name = 'NetworkError';
  }
}

export type RejectionReason =
  | 'tripMissing'
  | 'tripDeparted'
  | 'tripFull'
  | 'noSeats'
  | 'notEnoughSeats'
  | 'bookingMissing'
  | 'bookingDeparted';

/** The server understood a booking or cancellation and refused it. */
export class BookingRejectedError extends Error {
  constructor(
    /** A code, so the app can explain it in the pilgrim's language. */
    readonly reason: RejectionReason,
    readonly remainingSeats = 0
  ) {
    super(`Refused: ${reason}`);
    this.name = 'BookingRejectedError';
  }
}
