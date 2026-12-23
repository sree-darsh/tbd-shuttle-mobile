import { BookingRejectedError, NetworkError } from './api';
import type { Messages } from './messages';

export function getErrorMessage(error: unknown, t: Messages): string {
  if (error instanceof BookingRejectedError) {
    return error.reason === 'notEnoughSeats'
      ? t.notEnoughSeats(error.remainingSeats)
      : t.rejections[error.reason];
  }
  return error instanceof NetworkError ? t.networkError : t.unknownError;
}
