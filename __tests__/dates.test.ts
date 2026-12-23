import {
  formatDay,
  formatMonth,
  formatTime,
  getMonthWeeks,
  getUpcomingDays,
  istDate,
  toDateKey,
} from '@/lib/dates';

// 1:00 on 1 January in India is still 31 December in UTC and in the tests' time zone.
const earlyNewYear = new Date('2026-12-31T19:30:00Z');

it('runs in a time zone that is not India', () => {
  expect(new Date(0).getHours()).toBe(16);
});

it('shows days and times in India, whatever the device time zone', () => {
  expect(istDate(2027, 0, 1, 1)).toEqual(earlyNewYear);
  expect(formatTime(earlyNewYear, 'en')).toBe('1:00 am');
  expect(formatDay(earlyNewYear, 'en')).toBe('Fri, 1 Jan');
  expect(formatMonth(earlyNewYear, 'en')).toBe('January 2027');
  expect(toDateKey(earlyNewYear)).toBe('2027-01-01');
});

it('formats days and times in Malayalam', () => {
  expect(formatDay(earlyNewYear, 'ml')).toBe('ജനു 1, വെള്ളി');
  expect(formatTime(earlyNewYear, 'ml')).toBe('1:00 AM');
  expect(formatMonth(earlyNewYear, 'ml')).toBe('2027 ജനുവരി');
});

it('counts days from today in India, across a clock change on the device', () => {
  expect(getUpcomingDays(earlyNewYear, 2).map(toDateKey)).toEqual(['2027-01-01', '2027-01-02']);
  // Clocks in Los Angeles go forward on 14 March 2027.
  const days = getUpcomingDays(istDate(2027, 2, 13, 12), 4);
  expect(days.map(toDateKey)).toEqual(['2027-03-13', '2027-03-14', '2027-03-15', '2027-03-16']);
  expect(days.map((day) => formatTime(day, 'en'))).toEqual(Array(4).fill('12:00 am'));
});

it('lays out a month by the weekdays in India', () => {
  const weeks = getMonthWeeks(istDate(2027, 0, 1));
  expect(weeks[0]).toEqual([null, null, null, null, null, istDate(2027, 0, 1), istDate(2027, 0, 2)]);
  expect(weeks.flat().filter(Boolean)).toHaveLength(31);
});
