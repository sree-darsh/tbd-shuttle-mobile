import type { RejectionReason } from './api/errors';

export type Language = 'en' | 'ml';

const enRejections: Record<Exclude<RejectionReason, 'notEnoughSeats'>, string> = {
  tripMissing: 'This trip no longer exists.',
  tripDeparted: 'This trip has already departed.',
  tripFull: 'This trip is full.',
  noSeats: 'Book at least 1 seat.',
  bookingMissing: 'This booking no longer exists.',
  bookingDeparted: 'This trip has already departed, so the booking can no longer be cancelled.',
};

const enSeats = (count: number) => `${count} ${count === 1 ? 'seat' : 'seats'}`;

export const en = {
  appTitle: 'Pilgrim Shuttle',
  bookSeats: 'Book seats',
  tryAgain: 'Try again',
  close: 'Close',

  /** Names the other language in its own script, for people who cannot read this one. */
  changeLanguage: 'Change language to മലയാളം',
  bookATrip: 'Book a trip',
  myBookings: 'My bookings',

  welcome: 'Welcome, pilgrim',
  welcomeHint: 'Choose your route and day to book a shuttle seat.',
  /** Place names come from the server in English. */
  place: (name: string) => name,
  routeName: (origin: string, destination: string) => `${origin} to ${destination}`,
  unknownRoute: (route: string) =>
    `This link is for a route we do not run. Showing ${route}.`,
  unknownDate: (day: string) => `There is no booking for the date in this link. Showing ${day}.`,

  dateLabel: (day: string) => `Date, ${day}`,
  dateHint: 'Opens a calendar',
  date: 'Date',
  change: 'Change',
  chooseDate: 'Choose a date',
  lastDate: (day: string) => `Seats can be booked up to ${day}.`,
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  /** Column headings in the calendar, which have to fit in one cell. */
  weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],

  loadingRoutes: 'Loading routes…',
  loadingTrips: 'Loading trips…',
  loadingTrip: 'Loading trip…',
  loadingBookings: 'Loading bookings…',
  noRoutes: 'No shuttle routes are running right now.',
  noTrips: 'No trips on this day. Try another date.',
  tripNotFound: 'This trip could not be found.',
  noBookings: 'No bookings found for this number.',

  seats: enSeats,
  seatsLeft: (count: number) => `${enSeats(count)} left`,
  seatsLeftOf: (remaining: number, capacity: number) => `${remaining} of ${capacity} seats left`,
  tripStatus: { available: 'Book', full: 'Full', departed: 'Departed' },

  name: 'Name',
  phone: 'Phone number',
  seatCount: 'Number of seats',
  booking: 'Booking…',
  nameError: 'Enter the pilgrim’s name.',
  phoneError: 'Enter a valid 10-digit mobile number.',
  seatCountError: 'Enter how many seats you need, 1 or more.',
  notEnoughSeats: (remaining: number) => `Only ${enSeats(remaining)} left on this trip.`,

  bookingConfirmed: 'Booking confirmed',
  bookedFor: (count: number, name: string) => `${enSeats(count)} booked for ${name}`,
  bookedPhone: (phone: string) => `Phone: ${phone}`,
  bookingId: (id: string) => `Booking ID: ${id}`,
  earlierTry:
    'Your earlier try had already gone through, so the changes you made after it were not booked.',
  backToTrips: 'Back to trips',

  phoneUsedToBook: 'Phone number used to book',
  showBookings: 'Show bookings',
  seatsFor: (count: number, name: string) => `${enSeats(count)} for ${name}`,
  bookingStatus: { confirmed: 'Confirmed', cancelled: 'Cancelled', departed: 'Departed' },
  cancelBooking: 'Cancel booking',
  cancelBookingWithId: (id: string) => `Cancel booking ${id}`,
  cancelQuestion: 'Cancel this booking?',
  cancelDetails: (count: number, route: string, day: string, time: string) =>
    `${enSeats(count)} from ${route} on ${day} at ${time}. You cannot undo this.`,
  confirmCancel: 'Yes, cancel it',
  keepBooking: 'Keep booking',
  cancelFailed: (id: string) => `Could not cancel booking ${id}`,

  rejections: enRejections,
  networkError: 'Could not reach the shuttle service. Check your connection and try again.',
  unknownError: 'Something went wrong. Please try again.',
  bookingUnconfirmed:
    'We could not confirm your booking. Check your connection and try again here. You will not be booked twice.',
  cancelUnconfirmed:
    'We could not confirm the cancellation, so this booking may still be active. Check your connection and try again.',
};

export type Messages = typeof en;

const mlPlaces: Partial<Record<string, string>> = {
  Nilakkal: 'നിലയ്ക്കൽ',
  Pamba: 'പമ്പ',
  Erumeli: 'എരുമേലി',
};

const mlSeats = (count: number) => `${count} സീറ്റ്`;

const ml: Messages = {
  appTitle: 'തീർത്ഥാടക ഷട്ടിൽ',
  bookSeats: 'സീറ്റ് ബുക്ക് ചെയ്യുക',
  tryAgain: 'വീണ്ടും ശ്രമിക്കുക',
  close: 'അടയ്ക്കുക',

  changeLanguage: 'ഭാഷ English ആക്കുക',
  bookATrip: 'ബുക്ക് ചെയ്യുക',
  myBookings: 'എന്റെ ബുക്കിംഗ്',

  welcome: 'സ്വാഗതം, തീർത്ഥാടകരേ',
  welcomeHint: 'ഷട്ടിൽ സീറ്റ് ബുക്ക് ചെയ്യാൻ റൂട്ടും ദിവസവും തിരഞ്ഞെടുക്കുക.',
  place: (name) => mlPlaces[name] ?? name,
  routeName: (origin, destination) => `${origin} മുതൽ ${destination} വരെ`,
  unknownRoute: (route) =>
    `ഈ ലിങ്കിലെ റൂട്ടിൽ ഞങ്ങൾക്ക് സർവീസ് ഇല്ല. ${route} ഉള്ള റൂട്ട് കാണിക്കുന്നു.`,
  unknownDate: (day) => `ഈ ലിങ്കിലെ തീയതിയിൽ ബുക്കിംഗ് ഇല്ല. കാണിക്കുന്ന തീയതി: ${day}.`,

  dateLabel: (day) => `തീയതി, ${day}`,
  dateHint: 'കലണ്ടർ തുറക്കും',
  date: 'തീയതി',
  change: 'മാറ്റുക',
  chooseDate: 'തീയതി തിരഞ്ഞെടുക്കുക',
  lastDate: (day) => `സീറ്റ് ബുക്ക് ചെയ്യാവുന്ന അവസാന തീയതി: ${day}.`,
  previousMonth: 'കഴിഞ്ഞ മാസം',
  nextMonth: 'അടുത്ത മാസം',
  weekdays: ['ഞാ', 'തി', 'ചൊ', 'ബു', 'വ്യാ', 'വെ', 'ശ'],

  loadingRoutes: 'റൂട്ടുകൾ ലോഡ് ചെയ്യുന്നു…',
  loadingTrips: 'യാത്രകൾ ലോഡ് ചെയ്യുന്നു…',
  loadingTrip: 'യാത്ര ലോഡ് ചെയ്യുന്നു…',
  loadingBookings: 'ബുക്കിംഗുകൾ ലോഡ് ചെയ്യുന്നു…',
  noRoutes: 'ഇപ്പോൾ ഷട്ടിൽ റൂട്ടുകളൊന്നും ഓടുന്നില്ല.',
  noTrips: 'ഈ ദിവസം യാത്രകളില്ല. മറ്റൊരു തീയതി നോക്കുക.',
  tripNotFound: 'ഈ യാത്ര കണ്ടെത്താനായില്ല.',
  noBookings: 'ഈ നമ്പറിൽ ബുക്കിംഗുകളൊന്നുമില്ല.',

  seats: mlSeats,
  seatsLeft: (count) => `${mlSeats(count)} ബാക്കി`,
  seatsLeftOf: (remaining, capacity) => `${capacity} സീറ്റിൽ ${remaining} ബാക്കി`,
  tripStatus: { available: 'ബുക്ക് ചെയ്യുക', full: 'സീറ്റില്ല', departed: 'പുറപ്പെട്ടു' },

  name: 'പേര്',
  phone: 'ഫോൺ നമ്പർ',
  seatCount: 'സീറ്റുകളുടെ എണ്ണം',
  booking: 'ബുക്ക് ചെയ്യുന്നു…',
  nameError: 'യാത്ര ചെയ്യുന്നയാളുടെ പേര് നൽകുക.',
  phoneError: 'ശരിയായ 10 അക്ക മൊബൈൽ നമ്പർ നൽകുക.',
  seatCountError: 'എത്ര സീറ്റ് വേണമെന്ന് നൽകുക. കുറഞ്ഞത് 1.',
  notEnoughSeats: (remaining) => `ഈ യാത്രയിൽ ${mlSeats(remaining)} മാത്രമേ ബാക്കിയുള്ളൂ.`,

  bookingConfirmed: 'ബുക്കിംഗ് ഉറപ്പായി',
  bookedFor: (count, name) => `${name} എന്ന പേരിൽ ${mlSeats(count)} ബുക്ക് ചെയ്തു`,
  bookedPhone: (phone) => `ഫോൺ: ${phone}`,
  bookingId: (id) => `ബുക്കിംഗ് ഐഡി: ${id}`,
  earlierTry:
    'നിങ്ങളുടെ മുൻ ശ്രമത്തിൽ തന്നെ ബുക്കിംഗ് നടന്നിരുന്നു. അതിനുശേഷം വരുത്തിയ മാറ്റങ്ങൾ ബുക്ക് ചെയ്തിട്ടില്ല.',
  backToTrips: 'യാത്രകളിലേക്ക് മടങ്ങുക',

  phoneUsedToBook: 'ബുക്ക് ചെയ്യാൻ ഉപയോഗിച്ച ഫോൺ നമ്പർ',
  showBookings: 'ബുക്കിംഗുകൾ കാണിക്കുക',
  seatsFor: (count, name) => `${name} എന്ന പേരിൽ ${mlSeats(count)}`,
  bookingStatus: { confirmed: 'ഉറപ്പായി', cancelled: 'റദ്ദാക്കി', departed: 'പുറപ്പെട്ടു' },
  cancelBooking: 'ബുക്കിംഗ് റദ്ദാക്കുക',
  cancelBookingWithId: (id) => `ബുക്കിംഗ് ${id} റദ്ദാക്കുക`,
  cancelQuestion: 'ഈ ബുക്കിംഗ് റദ്ദാക്കണോ?',
  cancelDetails: (count, route, day, time) =>
    `${route}, ${day}, ${time}, ${mlSeats(count)}. റദ്ദാക്കിയാൽ തിരിച്ചെടുക്കാനാവില്ല.`,
  confirmCancel: 'അതെ, റദ്ദാക്കുക',
  keepBooking: 'ബുക്കിംഗ് നിലനിർത്തുക',
  cancelFailed: (id) => `ബുക്കിംഗ് ${id} റദ്ദാക്കാനായില്ല`,

  rejections: {
    tripMissing: 'ഈ യാത്ര ഇപ്പോൾ നിലവിലില്ല.',
    tripDeparted: 'ഈ യാത്ര പുറപ്പെട്ടുകഴിഞ്ഞു.',
    tripFull: 'ഈ യാത്രയിൽ സീറ്റ് ബാക്കിയില്ല.',
    noSeats: 'കുറഞ്ഞത് 1 സീറ്റ് ബുക്ക് ചെയ്യുക.',
    bookingMissing: 'ഈ ബുക്കിംഗ് ഇപ്പോൾ നിലവിലില്ല.',
    bookingDeparted: 'ഈ യാത്ര പുറപ്പെട്ടുകഴിഞ്ഞതിനാൽ ബുക്കിംഗ് ഇനി റദ്ദാക്കാനാവില്ല.',
  },
  networkError:
    'ഷട്ടിൽ സർവീസുമായി ബന്ധപ്പെടാനായില്ല. ഇന്റർനെറ്റ് കണക്ഷൻ പരിശോധിച്ച് വീണ്ടും ശ്രമിക്കുക.',
  unknownError: 'എന്തോ പിശക് സംഭവിച്ചു. വീണ്ടും ശ്രമിക്കുക.',
  bookingUnconfirmed:
    'നിങ്ങളുടെ ബുക്കിംഗ് ഉറപ്പാക്കാനായില്ല. ഇന്റർനെറ്റ് കണക്ഷൻ പരിശോധിച്ച് ഇവിടെത്തന്നെ വീണ്ടും ശ്രമിക്കുക. രണ്ടുതവണ ബുക്ക് ആവില്ല.',
  cancelUnconfirmed:
    'റദ്ദാക്കൽ ഉറപ്പാക്കാനായില്ല, അതിനാൽ ഈ ബുക്കിംഗ് ഇപ്പോഴും നിലവിലുണ്ടാകാം. ഇന്റർനെറ്റ് കണക്ഷൻ പരിശോധിച്ച് വീണ്ടും ശ്രമിക്കുക.',
};

export const messages: Record<Language, Messages> = { en, ml };
