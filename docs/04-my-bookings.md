# Step 4: My bookings

A menu below the "Pilgrim Shuttle" title switches between booking a trip and seeing existing bookings.

- `/bookings` (`src/app/bookings.tsx`) asks for the phone number used to book, then lists the bookings made with it.
- The phone number follows the same rules as the booking form, so `+91 98765 43210` finds a booking made with `9876543210`.
- Bookings are listed earliest departure first. Those on trips that have departed are amber, as in the trip list.
- The screen shows when bookings are loading, when there are none, and when the call fails.

## Mock API

`getBooking(phone)` returns every booking for that number, each with its trip and route. It is a list because one pilgrim can book more than one trip.
