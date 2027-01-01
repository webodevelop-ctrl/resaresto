import { addDays, today } from "./dates.ts";
import { getPool } from "./db.ts";
import { sendReminder } from "./mailer.ts";
import type { Reservation } from "./reservations.ts";

/** What a reminder needs to know about a reservation. */
export type ReminderTarget = Pick<
  Reservation,
  "id" | "date" | "time" | "partySize" | "name" | "email"
>;

export type ReminderReport = {
  /** The day the reminders are about. */
  date: string;
  /** How many emails were handed to the mailer. */
  sent: number;
};

/** The day to remind today: tomorrow, in Paris. */
export function getReminderDay(day = today()): string {
  return addDays(day, 1);
}

/**
 * The confirmed reservations of a day that left an email address, in the
 * order of the service. A cancelled one gets no reminder, nor one taken by
 * phone, which has no address.
 */
export async function listReminderTargets(
  date: string,
): Promise<ReminderTarget[]> {
  const { rows } = await getPool().query<ReminderTarget>(
    `SELECT r.id, r.date, s.time, r.party_size AS "partySize", r.name, r.email
     FROM reservations r JOIN slots s ON s.id = r.slot_id
     WHERE r.date = $1 AND r.email IS NOT NULL
       AND r.status = 'booked'
     ORDER BY s.time, r.id`,
    [date],
  );
  return rows;
}

type Dependencies = {
  listReminderTargets: typeof listReminderTargets;
  sendReminder: typeof sendReminder;
};

/**
 * Sends the reminder of each reservation of the day. One at a time: a small
 * SMTP server refuses a burst. The mailer never throws: an email that fails
 * is logged there, and the others still leave.
 */
export async function sendReminders(
  date: string,
  dependencies: Dependencies = { listReminderTargets, sendReminder },
): Promise<ReminderReport> {
  const targets = await dependencies.listReminderTargets(date);
  for (const target of targets) {
    await dependencies.sendReminder(target);
  }
  return { date, sent: targets.length };
}
