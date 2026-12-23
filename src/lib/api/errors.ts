/**
 * No reply arrived. The server may still have handled the call, so only retry a booking
 * with the same `requestId`. Cancelling can always be repeated.
 */
export class NetworkError extends Error {
  constructor() {
    super('Could not reach the shuttle service. Check your connection and try again.');
    this.name = 'NetworkError';
  }
}

/** The server understood a booking or cancellation and refused it. */
export class BookingRejectedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BookingRejectedError';
  }
}
