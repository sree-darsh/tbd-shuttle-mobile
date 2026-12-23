import { MockShuttleApi, NetworkError, SEEDED_DAYS, type Trip } from '@/lib/api';
import { getUpcomingDays, toDateKey } from '@/lib/dates';

const HOUR_MS = 60 * 60 * 1000;

function makeTrip(overrides: Partial<Trip> = {}): Trip {
  return {
    id: 'trip',
    routeId: 'nilakkal-pamba',
    departureTime: new Date(Date.now() + HOUR_MS).toISOString(),
    seatCapacity: 40,
    remainingSeats: 10,
    ...overrides,
  };
}

function makeApi(trip: Trip, failureRate = 0) {
  return new MockShuttleApi({ failureRate, minDelayMs: 0, maxDelayMs: 0, trips: [trip] });
}

const request = { tripId: 'trip', name: 'Anand', phone: '9876543210', seats: 3 };

async function remainingSeats(api: MockShuttleApi, trip: Trip) {
  const [found] = await api.getTrips(trip.routeId, toDateKey(new Date(trip.departureTime)));
  return found.remainingSeats;
}

describe('network simulation', () => {
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it.each([
    [0, 200],
    [0.5, 850],
    [1, 1500],
  ])('with random value %d responds after %d ms', async (random, expectedMs) => {
    jest.useFakeTimers();
    jest.spyOn(Math, 'random').mockReturnValue(random);
    const onSettled = jest.fn();
    new MockShuttleApi({ failureRate: 0 }).getRoutes().then(onSettled);

    await jest.advanceTimersByTimeAsync(expectedMs - 1);
    expect(onSettled).not.toHaveBeenCalled();
    await jest.advanceTimersByTimeAsync(1);
    expect(onSettled).toHaveBeenCalled();
  });

  it('fails 20% of calls by default', async () => {
    const api = new MockShuttleApi({ minDelayMs: 0, maxDelayMs: 0 });
    const random = jest.spyOn(Math, 'random');

    random.mockReturnValue(0.19);
    await expect(api.getRoutes()).rejects.toThrow(NetworkError);
    random.mockReturnValue(0.2);
    await expect(api.getRoutes()).resolves.toHaveLength(3);
  });

  it('does not take seats when a booking call fails', async () => {
    const trip = makeTrip();
    const api = makeApi(trip, 0.2);
    jest.spyOn(Math, 'random').mockReturnValue(0);
    await expect(api.createBooking(request)).rejects.toThrow(NetworkError);
    jest.spyOn(Math, 'random').mockReturnValue(0.9);

    expect(await remainingSeats(api, trip)).toBe(10);
  });
});

it('seeds every route with trips for 7 days, some full and some departed', async () => {
  const api = new MockShuttleApi({ failureRate: 0, minDelayMs: 0, maxDelayMs: 0 });
  const routes = await api.getRoutes();
  const days = getUpcomingDays(new Date(), SEEDED_DAYS).map(toDateKey);
  expect(routes.length).toBeGreaterThanOrEqual(3);
  expect(days).toHaveLength(7);

  for (const route of routes) {
    const tripsByDay = await Promise.all(days.map((day) => api.getTrips(route.id, day)));
    for (const trips of tripsByDay) {
      expect(trips.some((trip) => trip.remainingSeats === 0)).toBe(true);
      expect(trips.some((trip) => trip.remainingSeats > 0)).toBe(true);
    }
    expect(tripsByDay[0].some((trip) => Date.parse(trip.departureTime) <= Date.now())).toBe(true);
  }
});

describe('createBooking', () => {
  it('takes the booked seats off the trip', async () => {
    const trip = makeTrip();
    const api = makeApi(trip);
    await expect(api.createBooking(request)).resolves.toMatchObject(request);
    expect(await remainingSeats(api, trip)).toBe(7);
  });

  it('never oversells when bookings arrive together', async () => {
    const trip = makeTrip();
    const api = makeApi(trip);
    const results = await Promise.allSettled([
      api.createBooking({ ...request, seats: 6 }),
      api.createBooking({ ...request, seats: 6 }),
    ]);
    expect(results.map(({ status }) => status).sort()).toEqual(['fulfilled', 'rejected']);
    expect(await remainingSeats(api, trip)).toBe(4);
  });

  it.each([
    ['full', makeTrip({ remainingSeats: 0 }), 1, /full/],
    ['departed', makeTrip({ departureTime: new Date(0).toISOString() }), 1, /departed/],
    ['short of seats', makeTrip(), 11, /Only 10 seats/],
  ])('rejects a trip that is %s', async (_, trip, seats, message) => {
    await expect(makeApi(trip).createBooking({ ...request, seats })).rejects.toThrow(message);
  });
});

it('getBooking returns only the bookings for that phone, earliest departure first', async () => {
  const later = makeTrip({ id: 'later', departureTime: new Date(Date.now() + 2 * HOUR_MS).toISOString() });
  const sooner = makeTrip({ id: 'sooner' });
  const api = new MockShuttleApi({
    failureRate: 0,
    minDelayMs: 0,
    maxDelayMs: 0,
    trips: [later, sooner],
  });
  await api.createBooking({ ...request, tripId: 'later' });
  await api.createBooking({ ...request, tripId: 'sooner' });
  await api.createBooking({ ...request, tripId: 'sooner', phone: '9000000000' });

  const bookings = await api.getBooking(request.phone);
  expect(bookings.map(({ trip }) => trip.id)).toEqual(['sooner', 'later']);
  expect(bookings[0].route.origin).toBe('Nilakkal');
});
