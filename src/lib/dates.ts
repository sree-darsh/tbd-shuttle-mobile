import type { Language } from './messages';

const locales: Record<Language, string> = { en: 'en-IN', ml: 'ml-IN' };

// Trips run in India, so days and times here are always in Indian Standard Time, whatever the
// device's time zone is. A day is the Date of its midnight in India. Do not use local methods
// such as getDate() or setHours() on these.
const TIME_ZONE = 'Asia/Kolkata';
const MINUTE_MS = 60 * 1000;
// India has no daylight saving time, so the offset never changes.
const IST_OFFSET_MS = 330 * MINUTE_MS;

/** The moment a clock in India shows this time. `month` starts at 0, as in `Date`. */
export function istDate(year: number, month: number, day: number, hour = 0, minute = 0): Date {
  return new Date(Date.UTC(year, month, day, hour, minute) - IST_OFFSET_MS);
}

function getIstParts(date: Date) {
  const shifted = new Date(date.getTime() + IST_OFFSET_MS);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth(),
    day: shifted.getUTCDate(),
    weekday: shifted.getUTCDay(),
  };
}

/** Formats a date as YYYY-MM-DD. */
export function toDateKey(date: Date): string {
  return new Date(date.getTime() + IST_OFFSET_MS).toISOString().slice(0, 10);
}

/** Midnight at the start of each of the next `count` days, today included. */
export function getUpcomingDays(now: Date, count: number): Date[] {
  const { year, month, day } = getIstParts(now);
  return Array.from({ length: count }, (_, offset) => istDate(year, month, day + offset));
}

export function atTime(day: Date, hour: number, minute: number): Date {
  return new Date(day.getTime() + (hour * 60 + minute) * MINUTE_MS);
}

export function getDayOfMonth(date: Date): number {
  return getIstParts(date).day;
}

/** The first day of the month `offset` months after the one `date` is in. */
export function getMonthStart(date: Date, offset = 0): Date {
  const { year, month } = getIstParts(date);
  return istDate(year, month + offset, 1);
}

export function formatDay(date: Date, language: Language): string {
  return date.toLocaleDateString(locales[language], {
    timeZone: TIME_ZONE,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

export function formatTime(date: Date, language: Language): string {
  return date.toLocaleTimeString(locales[language], {
    timeZone: TIME_ZONE,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatMonth(date: Date, language: Language): string {
  return date.toLocaleDateString(locales[language], {
    timeZone: TIME_ZONE,
    month: 'long',
    year: 'numeric',
  });
}

/** Weeks of a month, Sunday first, with null where a week runs outside the month. */
export function getMonthWeeks(monthStart: Date): (Date | null)[][] {
  const { year, month, weekday: leadingBlanks } = getIstParts(monthStart);
  const dayCount = getIstParts(istDate(year, month + 1, 0)).day;
  const weekCount = Math.ceil((leadingBlanks + dayCount) / 7);
  return Array.from({ length: weekCount }, (_, week) =>
    Array.from({ length: 7 }, (_, weekday) => {
      const day = week * 7 + weekday - leadingBlanks + 1;
      return day >= 1 && day <= dayCount ? istDate(year, month, day) : null;
    })
  );
}
