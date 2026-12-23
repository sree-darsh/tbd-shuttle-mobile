import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, renderRouter, screen, within } from 'expo-router/testing-library';
import { AccessibilityInfo, Dimensions, StyleSheet } from 'react-native';

import RootLayout from '@/app/_layout';
import BookRoute from '@/app/book';
import BookingsRoute from '@/app/bookings';
import IndexRoute from '@/app/index';
import TripsRoute from '@/app/trips';
import { calendarFits } from '@/components/Calendar';
import { ApiContext, MockShuttleApi, NetworkError } from '@/lib/api';
import { istDate } from '@/lib/dates';

const announce = jest.mocked(AccessibilityInfo.announceForAccessibilityWithOptions);
const sendEvent = jest.mocked(AccessibilityInfo.sendAccessibilityEvent);

async function openApp() {
  const api = new MockShuttleApi({
    failureRate: 0,
    minDelayMs: 0,
    maxDelayMs: 0,
    trips: [
      {
        id: 'open',
        routeId: 'PMB-LK',
        departureTime: istDate(2026, 0, 16, 15).toISOString(),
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

/** Finds controls the way a screen reader does: only by what they are and what they are called. */
const press = async (name: string | RegExp) =>
  fireEvent.press(await screen.findByRole('button', { name }));

/** Everything that can be used on screen must say what it is. */
function expectEveryControlToHaveAName() {
  const controls = ['button', 'tab', 'radio'].flatMap((role) => screen.queryAllByRole(role as 'tab'));
  expect(controls.length).toBeGreaterThan(0);
  for (const control of controls) {
    expect(control).toHaveAccessibleName();
  }
}

async function openForm() {
  await press('Pamba to Nilakkal');
  await press('Date, Thu, 15 Jan');
  expectEveryControlToHaveAName();
  await press('Fri, 16 Jan');
  expectEveryControlToHaveAName();
  await press('3:00 pm, 10 of 40 seats left, Book');
  await screen.findByLabelText('Name');
}

async function fillForm() {
  await fireEvent.changeText(screen.getByLabelText('Name'), 'Anand');
  await fireEvent.changeText(screen.getByLabelText('Phone number'), '9876543210');
  await fireEvent.changeText(screen.getByLabelText('Number of seats'), '3');
}

/** The accessibility labels of the views the screen reader was moved to. */
async function getFocusedLabels() {
  await act(() => jest.advanceTimersByTimeAsync(100));
  return sendEvent.mock.calls.map(([view, event]) => {
    expect(event).toBe('focus');
    return (view as unknown as { props: { accessibilityLabel: string } }).props.accessibilityLabel;
  });
}

beforeEach(async () => {
  jest.useFakeTimers({ now: istDate(2026, 0, 15, 12) });
  announce.mockClear();
  sendEvent.mockClear();
  await AsyncStorage.clear();
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

it('completes a booking by names alone, and moves to the result', async () => {
  await openApp();
  await openForm();
  await fillForm();
  await press('Book seats');
  await screen.findByText('Booking confirmed');

  expect(await getFocusedLabels()).toEqual([
    'Booking confirmed. 3 seats booked for Anand. Phone: 9876543210. Booking ID: BK1001',
  ]);
  await press('Back to trips');
});

it('reads out a failed booking each time, and leaves the focus on the button', async () => {
  const api = await openApp();
  jest.spyOn(api, 'createBooking').mockImplementation(async () => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    throw new NetworkError();
  });
  await openForm();
  await fillForm();
  for (let count = 1; count <= 2; count += 1) {
    await press('Book seats');
    expect(screen.queryByRole('alert')).not.toBeOnTheScreen();
    await screen.findByRole('alert', { name: /could not confirm your booking/ });
    expect(announce).toHaveBeenCalledTimes(count);
  }
  expect(announce).toHaveBeenLastCalledWith(
    expect.stringContaining('We could not confirm your booking.'),
    { queue: true }
  );
  expect(await getFocusedLabels()).toEqual([]);
});

it('moves to the first field that needs correcting, which says what is wrong', async () => {
  await openApp();
  await openForm();
  await fireEvent.changeText(screen.getByLabelText('Name'), 'Anand');
  await press('Book seats');

  const label = 'Phone number, Enter a valid 10-digit mobile number.';
  expect(await getFocusedLabels()).toEqual([label]);
  expect(screen.getByLabelText(label)).toBeOnTheScreen();
});

it('gives each day in the calendar 48 dp on a 360 dp wide phone', async () => {
  expect(calendarFits(360, 1)).toBe(true);
  expect(calendarFits(359, 1)).toBe(false);
  expect(calendarFits(411, 2)).toBe(false);

  await openApp();
  await press('Date, Thu, 15 Jan');
  const day = screen.getByRole('button', { name: 'Fri, 16 Jan' });
  expect(StyleSheet.flatten(day.props.style)).toMatchObject({ flex: 1, minHeight: 48 });
});

it('lists the days as rows when the text is too large for a calendar', async () => {
  const window = Dimensions.get('window');
  await act(async () => Dimensions.set({ window: { ...window, width: 360, fontScale: 3 } }));
  try {
    await openApp();
    await press('Date, Thu, 15 Jan');
    expect(screen.queryByRole('button', { name: 'Next month' })).not.toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Thu, 15 Jan' })).toBeSelected();
    const day = screen.getByRole('button', { name: 'Fri, 16 Jan' });
    expect(within(day).getByText('Fri, 16 Jan')).toBeOnTheScreen();
    await fireEvent.press(day);
    expect(await screen.findByRole('button', { name: 'Date, Fri, 16 Jan' })).toBeOnTheScreen();
  } finally {
    await act(async () => Dimensions.set({ window }));
  }
});
