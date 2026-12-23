import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import RootLayout from '@/app/_layout';
import BookRoute from '@/app/book';
import BookingsRoute from '@/app/bookings';
import IndexRoute from '@/app/index';
import TripsRoute from '@/app/trips';
import { ApiContext, BookingRejectedError, MockShuttleApi } from '@/lib/api';
import { istDate } from '@/lib/dates';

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
  const app = await renderRouter(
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
  await screen.findByText(/^3:00/);
  return { api, app };
}

// Each names the language it changes to.
const toMalayalam = () => screen.getByRole('button', { name: /മലയാളം$/ });
const toEnglish = () => screen.getByRole('button', { name: /English/ });

beforeEach(async () => {
  jest.useFakeTimers({ now: istDate(2026, 0, 15, 12) });
  await AsyncStorage.clear();
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

it('switches labels, buttons, dates and times to Malayalam and back', async () => {
  await openApp();
  expect(screen.getByRole('button', { name: 'Date, Thu, 15 Jan' })).toBeOnTheScreen();

  await fireEvent.press(toMalayalam());
  expect(toEnglish()).toBeOnTheScreen();
  expect(screen.getByRole('tab', { name: 'എന്റെ ബുക്കിംഗ്' })).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'നിലയ്ക്കൽ മുതൽ പമ്പ വരെ' })).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'തീയതി, ജനു 15, വ്യാഴം' })).toBeOnTheScreen();
  expect(screen.getByText('3:00 PM')).toBeOnTheScreen();
  expect(screen.queryByText(/seats left/)).not.toBeOnTheScreen();

  await fireEvent.press(toEnglish());
  expect(screen.getByText('3:00 pm')).toBeOnTheScreen();
});

it('explains a refused booking in Malayalam', async () => {
  const { api } = await openApp();
  jest
    .spyOn(api, 'createBooking')
    .mockRejectedValueOnce(new BookingRejectedError('notEnoughSeats', 2));
  await fireEvent.press(toMalayalam());
  await fireEvent.press(screen.getByRole('button', { name: /ബുക്ക് ചെയ്യുക$/ }));
  await fireEvent.changeText(await screen.findByLabelText('പേര്'), 'Anand');
  await fireEvent.changeText(screen.getByLabelText('ഫോൺ നമ്പർ'), '9876543210');
  await fireEvent.press(screen.getByRole('button', { name: 'സീറ്റ് ബുക്ക് ചെയ്യുക' }));
  expect(
    await screen.findByText('ഈ യാത്രയിൽ 2 സീറ്റ് മാത്രമേ ബാക്കിയുള്ളൂ.')
  ).toBeOnTheScreen();
});

it('remembers the choice after the app is closed', async () => {
  const { app } = await openApp();
  await fireEvent.press(toMalayalam());
  await app.unmount();

  await openApp();
  expect(toEnglish()).toBeOnTheScreen();
});

it('follows the phone until a language is chosen', async () => {
  jest.mocked(getLocales).mockReturnValueOnce([{ languageCode: 'ml' }] as never);
  await openApp();
  expect(toEnglish()).toBeOnTheScreen();
});
