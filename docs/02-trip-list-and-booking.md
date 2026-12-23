# Step 2: Trip list and booking form

A pilgrim picks a route and a date, sees that day's trips, and books seats on one of them.

## Screens

| Path | File | What it does |
| --- | --- | --- |
| `/` | `src/app/index.tsx` | Route and date pickers, and the trips for that choice |
| `/book` | `src/app/book.tsx` | Booking form, then the confirmation |

Navigation uses Expo Router, which replaces `App.tsx` and `index.ts` from step 1. Files in `src/app/` only define routes; the screens are in `src/screens/`.

## Mock API

`MockShuttleApi` in `src/lib/api/` implements the `ShuttleApi` interface and keeps its data in memory.

| Method | Returns |
| --- | --- |
| `getRoutes()` | All routes |
| `getTrips(routeId, date)` | Trips on a route for a `YYYY-MM-DD` date, earliest first |
| `createBooking(request)` | The new booking |

- Every call takes a random 200 to 1500 ms.
- 20% of calls fail with a `NetworkError`. Pass `failureRate` (0 to 1) to the constructor to change this. The app's instance is created in `src/lib/api/ApiContext.ts`.
- A failed call never changes any data, so it is always safe to retry.
- A booking the server refuses, for example on a full trip, throws a `BookingRejectedError`.
- There are 3 routes, each with 8 trips a day for 7 days starting today. Two of the 8 are full. The midnight trip means today always has a departed trip.

## Booking rules

- Name is required.
- Phone must be a 10-digit Indian mobile number. `+91` or a leading `0` is accepted and removed.
- Seats must be a whole number from 1 up to the seats remaining.
- Full and departed trips cannot be opened from the list. The booking screen and the API check again, because a trip can depart while the form is open.

The calendar only allows the 7 days that have trips. It is part of the app because Expo's date pickers do not run on web.

The facts on the trip list are in `src/lib/pilgrimFacts.ts`.

The trip list reloads whenever the pilgrim returns to it, so the seat counts include their booking.

## Tests

- `__tests__/MockShuttleApi.test.ts`: delays, failures, seed data and booking rules
- `__tests__/bookingForm.test.ts`: form validation
- `__tests__/booking-flow.test.tsx`: widget tests that go through the screens, including booking 3 of 10 seats and seeing 7 left
