// Days are "YYYY-MM-DD" text, which sorts and compares in date order. UTC is
// only used for calendar arithmetic: it has no daylight saving time.

const parisDay = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Paris",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** The current day in Paris. */
export function today(): string {
  return parisDay.format(new Date());
}

const parisTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Paris",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** The current time in Paris, "HH:MM". */
export function currentTime(): string {
  return parisTime.format(new Date());
}

/** Midnight UTC of a day: the instant used for calendar arithmetic. */
function toUtcDate(day: string): Date {
  return new Date(`${day}T00:00:00Z`);
}

/** True for a day that exists: "2026-02-30" does not. */
export function isDay(value: unknown): value is string {
  if (typeof value !== "string" || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = toUtcDate(value);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

/** Whole calendar days later, or earlier with a negative count. */
export function addDays(day: string, count: number): string {
  const date = toUtcDate(day);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}

/** The restaurant is closed on Sunday (0) and Monday (1). */
export function isOpenDay(day: string): boolean {
  return toUtcDate(day).getUTCDay() > 1;
}
