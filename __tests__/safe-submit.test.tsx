import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, renderRouter, screen, testRouter } from 'expo-router/testing-library';

import RootLayout from '@/app/_layout';
import BookRoute from '@/app/book';
import BookingsRoute from '@/app/bookings';
import IndexRoute from '@/app/index';
import TripsRoute from '@/app/trips';
import { ApiContext, MockShuttleApi, NetworkError } from '@/lib/api';
import { istDate } from '@/lib/dates';

const PHONE = '9876543210';

async function openApp() {
  const api = new MockShuttleApi({
    failureRate: 0,
    minDelayMs: 0,
    maxDelayMs: 0,
    trips: [
      {
        id: 'open',
        routeId: 'LK-PMB',
        departureTime: istDate(2026, 0, 15, 15).toISOString(),
        seatCapacity: 40,
        remainingSeats: 10,
      },
    ],
  });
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

const tripCard = () => screen.findByRole('button', { name: /Book$/ });
const bookButton = () => screen.getByRole('button', { name: 'Book seats' });

async function fillForm() {
  await fireEvent.press(await tripCard());
  await fireEvent.changeText(await screen.findByLabelText('Name'), 'Anand');
  await fireEvent.changeText(screen.getByLabelText('Phone number'), PHONE);
  await fireEvent.changeText(screen.getByLabelText('Number of seats'), '3');
}

/** Both taps land before React renders again, which two `fireEvent.press` calls cannot do. */
async function tapTwice(button: ReturnType<typeof bookButton>) {
  await act(async () => {
    button.props.onClick();
    button.props.onClick();
  });
}

async function getBookings(api: MockShuttleApi) {
  const bookings = api.getBooking(PHONE);
  await act(() => jest.advanceTimersByTimeAsync(0));
  return bookings;
}

/** Saves the next booking but fails as if the reply never arrived. */
function loseNextReply(api: MockShuttleApi) {
  const createBooking = api.createBooking.bind(api);
  return jest.spyOn(api, 'createBooking').mockImplementationOnce(async (request) => {
    await createBooking(request);
    throw new NetworkError();
  });
}

beforeEach(async () => {
  jest.useFakeTimers({ now: istDate(2026, 0, 15, 12) });
  await AsyncStorage.clear();
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

it('creates one booking when Book is tapped twice before the screen updates', async () => {
  const api = await openApp();
  const createBooking = jest.spyOn(api, 'createBooking');
  await fillForm();

  const button = bookButton();
  await tapTwice(button);

  expect(await screen.findByText('Booking confirmed')).toBeOnTheScreen();
  expect(createBooking).toHaveBeenCalledTimes(1);
  expect(await getBookings(api)).toHaveLength(1);
});

it('ignores taps while a slow request is running', async () => {
  const api = await openApp();
  let finish = () => {};
  const send = api.createBooking.bind(api);
  const createBooking = jest.spyOn(api, 'createBooking').mockImplementation(async (request) => {
    await new Promise<void>((resolve) => (finish = resolve));
    return send(request);
  });
  await fillForm();

  await fireEvent.press(bookButton());
  const button = screen.getByRole('button', { name: 'Booking…' });
  expect(button).toBeDisabled();
  await fireEvent.press(button);
  await act(async () => finish());

  expect(await screen.findByText('Booking confirmed')).toBeOnTheScreen();
  expect(createBooking).toHaveBeenCalledTimes(1);
});

it('keeps the form after a failure, and a retry books', async () => {
  const api = await openApp();
  jest.spyOn(api, 'createBooking').mockRejectedValueOnce(new NetworkError());
  await fillForm();
  await fireEvent.press(bookButton());

  expect(await screen.findByText(/could not confirm your booking/)).toBeOnTheScreen();
  expect(screen.getByLabelText('Name')).toHaveProp('value', 'Anand');
  expect(screen.getByLabelText('Phone number')).toHaveProp('value', PHONE);
  expect(screen.getByLabelText('Number of seats')).toHaveProp('value', '3');

  await fireEvent.press(bookButton());
  expect(await screen.findByText('Booking confirmed')).toBeOnTheScreen();
  expect(await getBookings(api)).toHaveLength(1);
});

it('does not book again when the first request had reached the server', async () => {
  const api = await openApp();
  loseNextReply(api);
  await fillForm();
  await fireEvent.press(bookButton());
  await screen.findByText(/could not confirm your booking/);

  await fireEvent.press(bookButton());
  expect(await screen.findByText('Booking ID: BK1001')).toBeOnTheScreen();
  expect(screen.queryByText(/earlier try/)).not.toBeOnTheScreen();
  expect(await getBookings(api)).toHaveLength(1);
});

it('shows what was really booked when the form was changed before the retry', async () => {
  const api = await openApp();
  loseNextReply(api);
  await fillForm();
  await fireEvent.press(bookButton());
  await screen.findByText(/could not confirm your booking/);

  await fireEvent.changeText(screen.getByLabelText('Number of seats'), '5');
  await fireEvent.press(bookButton());
  expect(await screen.findByText('3 seats booked for Anand')).toBeOnTheScreen();
  expect(screen.getByText(/earlier try had already gone through/)).toBeOnTheScreen();
  expect(await getBookings(api)).toHaveLength(1);
});

it('gives a second booking for the same trip its own request', async () => {
  const api = await openApp();
  for (let count = 0; count < 2; count += 1) {
    await fillForm();
    await fireEvent.press(bookButton());
    await fireEvent.press(await screen.findByRole('button', { name: 'Back to trips' }));
  }
  expect(await getBookings(api)).toHaveLength(2);
});

it('opens one booking form when a trip is tapped twice', async () => {
  await openApp();
  const card = await tripCard();
  await tapTwice(card);
  expect(await screen.findByLabelText('Name')).toBeOnTheScreen();

  await testRouter.back();
  expect(await tripCard()).toBeOnTheScreen();
});
