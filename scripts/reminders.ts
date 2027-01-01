// Sends the reminders of the reservations of tomorrow, or of the day given:
//   npm run reminders
//   npm run reminders -- 2027-01-09
// To run once a day, in the morning: the emails leave right away.
import { isDay } from "../lib/dates.ts";
import { getPool } from "../lib/db.ts";
import { getReminderDay, sendReminders } from "../lib/reminders.ts";

const [argument] = process.argv.slice(2);
if (argument !== undefined && !isDay(argument)) {
  console.error("Date attendue au format AAAA-MM-JJ.");
  process.exit(1);
}

try {
  const { date, sent } = await sendReminders(argument ?? getReminderDay());
  console.log(
    `Rappels du ${date} : ${sent} ${sent > 1 ? "e-mails envoyés" : "e-mail envoyé"}.`,
  );
} finally {
  await getPool().end();
}
