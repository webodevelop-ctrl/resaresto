// Calendar days as "YYYY-MM-DD" text. UTC is only used to count days: the
// single place where an instant matters is finding today's day in Paris.
export const BOOKING_WINDOW_DAYS = 60;
const DAY_MS = 86_400_000;

const toTime = (date: string) => Date.parse(`${date}T00:00:00Z`);
const toText = (time: number) => new Date(time).toISOString().slice(0, 10);

export function todayInParis(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Paris",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** True for an existing day written "YYYY-MM-DD". */
export function isDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const time = toTime(value);
  // PostgreSQL has no year zero.
  return (
    !value.startsWith("0000") && !Number.isNaN(time) && toText(time) === value
  );
}

export const addDays = (date: string, days: number) =>
  toText(toTime(date) + days * DAY_MS);

/** ISO 8601: 1 is Monday, 7 is Sunday. */
export const isoWeekday = (date: string) =>
  new Date(toTime(date)).getUTCDay() || 7;

/** Returns why the day cannot be booked, or null. */
export function bookingDateError(date: string, today: string): string | null {
  if (date < today) return "Cette date est passée.";
  if (date > addDays(today, BOOKING_WINDOW_DAYS)) {
    return `La réservation est possible ${BOOKING_WINDOW_DAYS} jours à l'avance au plus.`;
  }
  const weekday = isoWeekday(date);
  if (weekday === 1 || weekday === 7) {
    return "Le restaurant est fermé le dimanche et le lundi.";
  }
  return null;
}

/** `date` when it can be booked, else the next day that can, from today. */
export function firstBookable(date: string, today: string): string {
  let day =
    date < today || date > addDays(today, BOOKING_WINDOW_DAYS) ? today : date;
  while (bookingDateError(day, today)) day = addDays(day, 1);
  return day;
}
