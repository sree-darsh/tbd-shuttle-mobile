import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, renderRouter, screen, testRouter } from 'expo-router/testing-library';
import { Alert } from 'react-native';

import RootLayout from '@/app/_layout';
import BookRoute from '@/app/book';
import BookingsRoute from '@/app/bookings';
import IndexRoute from '@/app/index';
import TripsRoute from '@/app/trips';
import { ApiContext, MockShuttleApi, NetworkError, type Booking } from '@/lib/api';
import { istDate } from '@/lib/dates';

const PHONE = '9876543210';
const DEPARTURE = istDate(2026, 0, 15, 15);

async function advance(ms: number) {
  await act(() => jest.advanceTimersByTimeAsync(ms));
}

/** Opens My bookings on one booking of 3 seats for the 3:00 pm trip. */
async function openBookings() {
  const api = new MockShuttleApi({
    failureRate: 0,
    minDelayMs: 0,
    maxDelayMs: 0,
    trips: [
      {
        id: 'open',
        routeId: 'LK-PMB',
        departureTime: DEPARTURE.toISOString(),
        seatCapacity: 40,
        remainingSeats: 10,
      },
    ],
  });
  const booked = api.createBooking({
    requestId: 'first',
    tripId: 'open',
    name: 'Anand',
    phone: PHONE,
    seats: 3,
  });
  await jest.advanceTimersByTimeAsync(0);
  await booked;

  await renderRouter(
    {
      _layout: RootLayout,
      index: IndexRoute,
      trips: TripsRoute,
      book: BookRoute,
      bookings: BookingsRoute,
    },
    {
      initialUrl: '/trips',
      wrapper: ({ children }: { children: React.ReactNode }) => (
        <ApiContext value={api}>{children}</ApiContext>
      ),
    }
  );
  await testRouter.push('/bookings');
  return api;
}

async function search() {
  await fireEvent.changeText(screen.getByLabelText('Phone number used to book'), PHONE);
  await fireEvent.press(screen.getByRole('button', { name: 'Show bookings' }));
  await screen.findByText('Booking ID: BK1001');
}

/** Leaves the server's answer to the test. */
function holdCancellation(api: MockShuttleApi) {
  let succeed!: (booking: Booking) => void;
  let fail!: (error: Error) => void;
  const cancelBooking = jest.spyOn(api, 'cancelBooking').mockImplementationOnce(
    () =>
      new Promise((resolve, reject) => {
        succeed = resolve;
        fail = reject;
      })
  );
  return {
    cancelBooking,
    succeed: () => act(async () => succeed({ id: 'BK1001' } as Booking)),
    fail: () => act(async () => fail(new NetworkError())),
  };
}

const cancelButton = () => screen.queryByRole('button', { name: 'Cancel booking BK1001' });
const pressCancel = () => fireEvent.press(screen.getByRole('button', { name: /^Cancel booking/ }));
const confirm = () => fireEvent.press(screen.getByRole('button', { name: 'Yes, cancel it' }));

beforeEach(async () => {
  jest.useFakeTimers({ now: istDate(2026, 0, 15, 12) });
  await AsyncStorage.clear();
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

it('lists a booking with its route, Indian departure time, seats and status', async () => {
  await openBookings();
  await search();
  for (const text of [
    'Nilakkal',
    'Pamba',
    'Thu, 15 Jan',
    '3:00 pm',
    '3 seats for Anand',
    'Confirmed',
  ]) {
    expect(screen.getByText(text)).toBeOnTheScreen();
  }
});

it('asks before cancelling', async () => {
  const api = await openBookings();
  const cancelBooking = jest.spyOn(api, 'cancelBooking');
  await search();
  await pressCancel();
  expect(screen.getByText('Cancel this booking?')).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: 'Keep booking' }));

  expect(screen.queryByText('Cancel this booking?')).not.toBeOnTheScreen();
  expect(screen.getByText('Confirmed')).toBeOnTheScreen();
  expect(cancelBooking).not.toHaveBeenCalled();
});

it('shows the booking as cancelled before the server answers', async () => {
  const api = await openBookings();
  const { cancelBooking, succeed } = holdCancellation(api);
  await search();
  await pressCancel();
  await confirm();

  expect(screen.getByText('Cancelled')).toBeOnTheScreen();
  expect(cancelButton()).not.toBeOnTheScreen();
  await succeed();
  expect(screen.getByText('Cancelled')).toBeOnTheScreen();
  expect(cancelBooking).toHaveBeenCalledTimes(1);
});

it('puts the booking back with an error when cancelling fails, and can try again', async () => {
  const api = await openBookings();
  const alert = jest.spyOn(Alert, 'alert');
  const { fail } = holdCancellation(api);
  await search();
  await pressCancel();
  await confirm();
  expect(screen.getByText('Cancelled')).toBeOnTheScreen();

  await fail();
  expect(screen.getByText('Confirmed')).toBeOnTheScreen();
  expect(screen.getByText(/could not confirm the cancellation/)).toBeOnTheScreen();
  expect(alert).not.toHaveBeenCalled();

  await pressCancel();
  await confirm();
  await advance(0);
  expect(screen.getByText('Cancelled')).toBeOnTheScreen();
  expect(screen.queryByText(/could not confirm the cancellation/)).not.toBeOnTheScreen();
  await search();
  expect(screen.getByText('Cancelled')).toBeOnTheScreen();
});

it('alerts the pilgrim when cancelling fails after they left the screen', async () => {
  const api = await openBookings();
  const alert = jest.spyOn(Alert, 'alert');
  const { fail } = holdCancellation(api);
  await search();
  await pressCancel();
  await confirm();
  await testRouter.back();

  await fail();
  expect(alert).toHaveBeenCalledWith(
    'Could not cancel booking BK1001',
    expect.stringMatching(/may still be active/)
  );
});

it('explains why a departed booking cannot be cancelled', async () => {
  await openBookings();
  jest.setSystemTime(DEPARTURE);
  await search();
  expect(screen.getByText('Departed')).toBeOnTheScreen();
  expect(screen.getByText(/already departed, so the booking can no longer/)).toBeOnTheScreen();
  expect(cancelButton()).not.toBeOnTheScreen();
});

it('refuses to cancel when the trip departs while the pilgrim is deciding', async () => {
  const api = await openBookings();
  await search();
  await pressCancel();
  jest.setSystemTime(DEPARTURE);
  await confirm();
  await advance(0);

  expect(screen.getByText('Departed')).toBeOnTheScreen();
  expect(screen.getByText(/already departed/)).toBeOnTheScreen();
  await expect(
    Promise.all([api.getBooking(PHONE), advance(0)]).then(([[booking]]) => booking.status)
  ).resolves.toBe('confirmed');
});
