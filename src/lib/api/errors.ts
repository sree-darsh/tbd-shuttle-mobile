/** The call never reached the server, so it is safe to retry. */
export class NetworkError extends Error {
  constructor() {
    super('Could not reach the shuttle service. Check your connection and try again.');
    this.name = 'NetworkError';
  }
}

/** The server understood the booking and refused it. */
export class BookingRejectedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BookingRejectedError';
  }
}
