# tbd-shuttle-mobile
A React Native mobile application for pilgrim shuttle bus booking, trip discovery, seat selection, and booking management.

There is no real backend. An in-memory mock API stands in for one, with random delays and failures. Bookings are lost when the app restarts.

## Getting started

You need [Node.js](https://nodejs.org) (developed on version 24) and, to run on a phone, the Expo Go app.

```bash
npm install
npm start
```

Then scan the QR code with your phone, or press `w` to open the app in a browser.

## Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Starts the development server |
| `npm run android` | Starts the server and opens the app on Android |
| `npm run ios` | Starts the server and opens the app on the iOS simulator (macOS only) |
| `npm run web` | Starts the server and opens the app in a browser |
| `npm run typecheck` | Checks TypeScript types |
| `npm run lint` | Runs ESLint |
| `npm test` | Runs the unit and widget tests |

## Documentation

1. [Initial setup](docs/01-initial-setup.md)
2. [Trip list and booking form](docs/02-trip-list-and-booking.md)
3. [Design system](docs/03-design-system.md)
4. [My bookings](docs/04-my-bookings.md)
5. [Deep links and state restoration](docs/05-deep-links-and-state-restoration.md)
6. [Safe submit](docs/06-safe-submit.md)
7. [Cancellation and Indian time](docs/07-cancellation-and-indian-time.md)
8. [Accessibility and Malayalam](docs/08-accessibility-and-malayalam.md)
