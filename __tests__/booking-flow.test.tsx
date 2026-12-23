import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import RootLayout from '@/app/_layout';
import BookRoute from '@/app/book';
import BookingsRoute from '@/app/bookings';
import IndexRoute from '@/app/index';
import TripsRoute from '@/app/trips';
import { ApiContext, MockShuttleApi, NetworkError, type Trip } from '@/lib/api';
import { formatDay } from '@/lib/dates';

const NOW = new Date(2026, 0, 15, 12);

function makeTrip(id: string, hour: number, remainingSeats: number): Trip {
  return {
    id,
    routeId: 'LK-PMB',
    departureTime: new Date(2026, 0, 15, hour).toISOString(),
    seatCapacity: 40,
    remainingSeats,
  };
}

function makeApi(trips: Trip[]) {
  return new MockShuttleApi({ failureRate: 0, minDelayMs: 0, maxDelayMs: 0, trips });
}

async function renderApp(trips: Trip[], api = makeApi(trips)) {
  await renderRouter(
    {
      _layout: RootLayout,
      index: IndexRoute,
      trips: TripsRoute,
      book: BookRoute,
      bookings: BookingsRoute,
    },
    {
      wrapper: ({ children }: { children: React.ReactNode }) => (
        <ApiContext value={api}>{children}</ApiContext>
      ),
    }
  );
  return api;
}

async function fillForm(seats: string) {
  await fireEvent.changeText(await screen.findByLabelText('Name'), 'Anand');
  await fireEvent.changeText(screen.getByLabelText('Phone number'), '9876543210');
  await fireEvent.changeText(screen.getByLabelText('Number of seats'), seats);
}

const submit = () => fireEvent.press(screen.getByRole('button', { name: 'Book seats' }));

beforeEach(async () => {
  jest.useFakeTimers({ now: NOW });
  await AsyncStorage.clear();
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

it('shows 7 seats left after booking 3 of 10', async () => {
  await renderApp([makeTrip('open', 15, 10)]);
  expect(screen.getByText('Loading routes…')).toBeOnTheScreen();

  await fireEvent.press(await screen.findByRole('button', { name: /10 of 40 seats left, Book/ }));
  await fillForm('3');
  await submit();
  expect(screen.getByRole('button', { name: 'Booking…' })).toBeDisabled();
  expect(await screen.findByText('Booking confirmed')).toBeOnTheScreen();

  await fireEvent.press(screen.getByRole('button', { name: 'Back to trips' }));
  expect(await screen.findByText('7 of 40 seats left')).toBeOnTheScreen();
});

it('does not send a booking for more seats than remain', async () => {
  const api = await renderApp([makeTrip('open', 15, 10)]);
  const createBooking = jest.spyOn(api, 'createBooking');

  await fireEvent.press(await screen.findByRole('button', { name: /Book$/ }));
  await fillForm('11');
  await submit();

  expect(await screen.findByText('Only 10 seats left on this trip.')).toBeOnTheScreen();
  expect(createBooking).not.toHaveBeenCalled();
});

it('shows the trips for the day picked in the calendar', async () => {
  const nextDay = {
    ...makeTrip('next-day', 15, 21),
    departureTime: new Date(2026, 0, 16, 15).toISOString(),
  };
  await renderApp([makeTrip('today', 15, 10), nextDay]);
  expect(await screen.findByText('10 of 40 seats left')).toBeOnTheScreen();

  await fireEvent.press(screen.getByRole('button', { name: /^Date,/ }));
  const day = (date: number) =>
    screen.getByRole('button', { name: formatDay(new Date(2026, 0, date)) });
  expect(day(14)).toBeDisabled();
  expect(day(22)).toBeDisabled();
  await fireEvent.press(day(16));

  expect(await screen.findByText('21 of 40 seats left')).toBeOnTheScreen();
  expect(screen.queryByText('10 of 40 seats left')).not.toBeOnTheScreen();
});

it('disables full and departed trips', async () => {
  await renderApp([makeTrip('departed', 9, 10), makeTrip('full', 15, 0)]);

  expect(await screen.findByRole('button', { name: /Departed$/ })).toBeDisabled();
  expect(screen.getByRole('button', { name: /Full$/ })).toBeDisabled();
});

it('keeps the form and allows another try when booking fails', async () => {
  const api = await renderApp([makeTrip('open', 15, 10)]);
  jest.spyOn(api, 'createBooking').mockRejectedValueOnce(new NetworkError());

  await fireEvent.press(await screen.findByRole('button', { name: /Book$/ }));
  await fillForm('3');
  await submit();
  expect(await screen.findByText(/Could not reach/)).toBeOnTheScreen();
  expect(screen.getByLabelText('Name')).toHaveProp('value', 'Anand');

  await submit();
  expect(await screen.findByText('Booking confirmed')).toBeOnTheScreen();
});

it('offers a retry when trips fail to load, then shows that the day is empty', async () => {
  const api = makeApi([]);
  jest.spyOn(api, 'getTrips').mockRejectedValueOnce(new NetworkError());
  await renderApp([], api);

  await fireEvent.press(await screen.findByRole('button', { name: 'Try again' }));
  expect(await screen.findByText(/No trips on this day/)).toBeOnTheScreen();
});

it('shows a new booking under My bookings', async () => {
  await renderApp([makeTrip('open', 15, 10)]);
  await fireEvent.press(await screen.findByRole('button', { name: /Book$/ }));
  await fillForm('3');
  await submit();
  await fireEvent.press(await screen.findByRole('button', { name: 'Back to trips' }));

  await fireEvent.press(await screen.findByRole('tab', { name: 'My bookings' }));
  const search = () => fireEvent.press(screen.getByRole('button', { name: 'Show bookings' }));
  await search();
  expect(screen.getByText('Enter a valid 10-digit mobile number.')).toBeOnTheScreen();

  await fireEvent.changeText(screen.getByLabelText('Phone number used to book'), '9000000000');
  await search();
  expect(await screen.findByText('No bookings found for this number.')).toBeOnTheScreen();

  await fireEvent.changeText(screen.getByLabelText('Phone number used to book'), '+91 98765 43210');
  await search();
  expect(await screen.findByText('3 seats for Anand')).toBeOnTheScreen();
  expect(screen.getByText('Booking ID: BK1001')).toBeOnTheScreen();
});
