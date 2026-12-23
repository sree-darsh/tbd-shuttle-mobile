/** Formats a date as YYYY-MM-DD in the device's time zone. */
export function toDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Midnight at the start of each of the next `count` days, today included. */
export function getUpcomingDays(now: Date, count: number): Date[] {
  return Array.from(
    { length: count },
    (_, offset) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset)
  );
}

export function formatDay(date: Date): string {
  return date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });
}

export function formatMonth(date: Date): string {
  return date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

/** Weeks of a month, Sunday first, with null where a week runs outside the month. */
export function getMonthWeeks(year: number, month: number): (Date | null)[][] {
  const leadingBlanks = new Date(year, month, 1).getDay();
  const dayCount = new Date(year, month + 1, 0).getDate();
  const weekCount = Math.ceil((leadingBlanks + dayCount) / 7);
  return Array.from({ length: weekCount }, (_, week) =>
    Array.from({ length: 7 }, (_, weekday) => {
      const day = week * 7 + weekday - leadingBlanks + 1;
      return day >= 1 && day <= dayCount ? new Date(year, month, day) : null;
    })
  );
}
