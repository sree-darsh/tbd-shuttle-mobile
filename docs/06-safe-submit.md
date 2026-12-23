# Step 6: Safe submit

Tapping Book more than once, or retrying after a failure, creates one booking.

## The problem

When a booking call fails, the app cannot tell which of these happened:

1. The request never reached the server, so nothing was booked.
2. The server booked the seats, but its reply was lost.

A plain retry is right for the first case and books twice in the second.

## How it works

**In the app**

- `BookingForm` ignores taps while a request is running. It checks a ref, because a second tap can arrive before the button is drawn as disabled.
- The form creates one `requestId` when it opens and sends it with every try. It stays the same even if the pilgrim edits the form, because the earlier try may already have been booked.
- After a failure the form keeps its values, and the message says it is safe to try again.
- Tapping a trip twice in the list opens one form.

**In the mock API**

- `createBooking` looks for the `requestId` first. If it was already booked, it returns that booking and takes no more seats.
- This comes before the full, departed and seat checks. Otherwise a retry could be refused as "full" because of its own first try.
- A refused booking is not remembered, so the pilgrim can correct the form and try again.
- Half of failed bookings are now saved with only the reply lost, so the second case really happens. The overall failure rate is still 20%.

If the pilgrim changed the form before a retry and the first try had gone through, the confirmation shows what was really booked and says the changes were not.

A real server would need the same rule, with a unique constraint on `requestId` in its database.

## Known limit

The `requestId` lasts as long as the form is open. A pilgrim who leaves after a failed booking and starts again gets a new one, so they should check My bookings first.

## Tests

- `__tests__/safe-submit.test.tsx`: double taps, slow requests, failures, lost replies and edits before a retry
- `__tests__/MockShuttleApi.test.ts`: repeated requests, including when the first try took the last seats
