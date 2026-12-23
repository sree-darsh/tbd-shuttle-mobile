import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, renderRouter, screen, testRouter } from 'expo-router/testing-library';

import RootLayout from '@/app/_layout';
import BookRoute from '@/app/book';
import BookingsRoute from '@/app/bookings';
import IndexRoute from '@/app/index';
import TripsRoute from '@/app/trips';
import { ApiContext, MockShuttleApi, type Trip } from '@/lib/api';
import { formatDay, istDate } from '@/lib/dates';

const PATH = 'trips?route=PMB-LK&date=2026-12-27';
const LINK = `tobshuttle://${PATH}`;

// Seat counts tell the selections apart.
const trips = [
  makeTrip('LK-PMB', 23, 11),
  makeTrip('PMB-LK', 23, 22),
  makeTrip('PMB-LK', 27, 33),
  makeTrip('ERU-PMB', 27, 7),
];

function makeTrip(routeId: string, day: number, remainingSeats: number): Trip {
  return {
    id: `${routeId}_${day}`,
    routeId,
    departureTime: istDate(2026, 11, day, 15).toISOString(),
    seatCapacity: 40,
    remainingSeats,
  };
}

function makeApi() {
  return new MockShuttleApi({ failureRate: 0, minDelayMs: 0, maxDelayMs: 0, trips });
}

/** Delivers a link the way the phone does while the app is running. */
let openLink: (url: string) => void;
const nativeIntent = {
  default: () => null,
  legacy_subscribe: (listener: (url: string) => void) => {
    openLink = listener;
    return () => {};
  },
};

async function openApp(initialUrl = '/', api = makeApi()) {
  return renderRouter(
    {
      _layout: RootLayout,
      index: IndexRoute,
      trips: TripsRoute,
      book: BookRoute,
      bookings: BookingsRoute,
      '+native-intent': nativeIntent,
    },
    {
      initialUrl,
      wrapper: ({ children }: { children: React.ReactNode }) => (
        <ApiContext value={api}>{children}</ApiContext>
      ),
    }
  );
}

const seats = (count: number) => `${count} of 40 seats left`;
const routeCard = (name: string) => screen.getByRole('button', { name });

async function expectSelection(route: string, day: number, seatCount: number) {
  expect(await screen.findByText(seats(seatCount))).toBeOnTheScreen();
  expect(routeCard(route)).toBeSelected();
  const date = formatDay(istDate(2026, 11, day), 'en');
  expect(screen.getByRole('button', { name: `Date, ${date}` })).toBeOnTheScreen();
}

beforeEach(async () => {
  jest.useFakeTimers({ now: istDate(2026, 11, 23, 12) });
  await AsyncStorage.clear();
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

it('opens a deep link on its route and date', async () => {
  await openApp(`/${PATH}`);
  await expectSelection('Pamba to Nilakkal', 27, 33);
});

it('adds a link opened while the app is running to the back history', async () => {
  await openApp();
  await expectSelection('Nilakkal to Pamba', 23, 11);

  await act(async () => openLink(LINK));
  await expectSelection('Pamba to Nilakkal', 27, 33);

  await testRouter.back();
  await expectSelection('Nilakkal to Pamba', 23, 11);
});

it('says so when a link has an unknown route or a date that cannot be booked', async () => {
  await openApp('/trips?route=NOPE&date=2020-01-01');
  await expectSelection('Nilakkal to Pamba', 23, 11);
  expect(screen.getByText(/a route we do not run/)).toBeOnTheScreen();
  expect(screen.getByText(/no booking for the date/)).toBeOnTheScreen();
});

it('goes back through earlier selections', async () => {
  await openApp();
  await expectSelection('Nilakkal to Pamba', 23, 11);

  await fireEvent.press(routeCard('Pamba to Nilakkal'));
  await expectSelection('Pamba to Nilakkal', 23, 22);
  await fireEvent.press(screen.getByRole('button', { name: /^Date,/ }));
  await fireEvent.press(routeCard(formatDay(istDate(2026, 11, 27), 'en')));
  await expectSelection('Pamba to Nilakkal', 27, 33);

  await testRouter.back();
  await expectSelection('Pamba to Nilakkal', 23, 22);
  await testRouter.back();
  await expectSelection('Nilakkal to Pamba', 23, 11);
});

it('restores the selection after the app is closed', async () => {
  const app = await openApp('/trips?route=ERU-PMB&date=2026-12-27');
  await expectSelection('Erumeli to Pamba', 27, 7);
  await app.unmount();

  await openApp();
  await expectSelection('Erumeli to Pamba', 27, 7);
});

it('restores the route on today once the saved date has passed', async () => {
  await AsyncStorage.setItem(
    'trip-selection',
    JSON.stringify({ route: 'PMB-LK', date: '2026-12-22' })
  );
  await openApp();
  await expectSelection('Pamba to Nilakkal', 23, 22);
  expect(screen.queryByText(/in this link/)).not.toBeOnTheScreen();
});

it('starts on the default selection when the saved one is unreadable', async () => {
  await AsyncStorage.setItem('trip-selection', 'not json');
  await openApp();
  await expectSelection('Nilakkal to Pamba', 23, 11);
});

it('never shows a slow response for an earlier selection', async () => {
  const api = makeApi();
  const respond: Record<string, () => void> = {};
  jest.spyOn(api, 'getTrips').mockImplementation(
    (routeId, date) =>
      new Promise((resolve) => {
        respond[routeId] = () =>
          resolve(trips.filter((trip) => trip.id === `${routeId}_${Number(date.slice(-2))}`));
      })
  );
  await openApp('/trips?route=LK-PMB&date=2026-12-23', api);
  expect(await screen.findByText('Loading trips…')).toBeOnTheScreen();

  // Changes the selection of the same screen, so both responses reach the same list.
  await testRouter.setParams({ route: 'PMB-LK' });
  await act(async () => respond['PMB-LK']());
  await expectSelection('Pamba to Nilakkal', 23, 22);

  await act(async () => respond['LK-PMB']());
  await expectSelection('Pamba to Nilakkal', 23, 22);
  expect(screen.queryByText(seats(11))).not.toBeOnTheScreen();
});
