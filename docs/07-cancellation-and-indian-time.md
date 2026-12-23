# Step 7: Cancellation and Indian time

A pilgrim can cancel a booking from My bookings. Every day and time in the app is in Indian Standard Time.

## Booking status

| Status | When | Can be cancelled |
| --- | --- | --- |
| Confirmed | The trip has not departed | Yes, after a confirmation |
| Cancelled | The pilgrim cancelled it | No |
| Departed | The trip has departed | No, and the card says why |

## Cancelling

- The booking shows as cancelled as soon as the pilgrim confirms, before the server answers.
- If the call fails, the booking returns to its previous status and the card shows an error.
- `CancellationsProvider` keeps track of cancellations above the screens. If one fails after the pilgrim has left My bookings, or has searched for another number, the phone shows an alert instead.
- A trip can depart while the pilgrim is deciding. The server checks again and refuses, and the card then shows Departed with the reason.

A failed call may still have reached the server, as with [booking](06-safe-submit.md). The error therefore says the booking may still be active, not that it is. Trying again is always safe.

## Mock API

`cancelBooking(bookingId)` marks the booking as cancelled and gives its seats back to the trip.

- Repeating it returns the cancelled booking and gives no more seats back.
- It refuses with a `BookingRejectedError` once the trip has departed.
- It fails as often as the other calls. In half of those failures the cancellation was saved and only the reply was lost.

## Indian time

- `src/lib/dates.ts` is the only place that turns dates into days, times or text. It always uses Indian time, so "today", the calendar and the trips for a day are the same on every phone.
- Create a date with `istDate(2026, 0, 15, 15)`, not `new Date(2026, 0, 15, 15)`, which uses the phone's time zone.
- The tests run in the Los Angeles time zone (`jest.global-setup.js`), so a time that is not Indian fails them.

## Known limits

- Alerts do not appear in the browser preview. The error on the card does.
- If the app is closed while a cancellation is being sent, no alert is shown. My bookings shows the real status the next time.

## Tests

- `__tests__/cancel-booking.test.tsx`: confirming, cancelling at once, failing, leaving the screen and departed trips
- `__tests__/dates.test.ts`: days and times in India on a phone set to another time zone
- `__tests__/MockShuttleApi.test.ts`: seats given back once, and departed trips refused
