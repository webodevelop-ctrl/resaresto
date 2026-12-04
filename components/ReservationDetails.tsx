import { formatDay, formatTime } from "@/lib/dashboard/day";
import type { Reservation } from "@/lib/reservations/repository";

export type ReservationSummary = Pick<
  Reservation,
  "date" | "time" | "partySize" | "name" | "email" | "phone" | "note"
>;

/** What a client booked, as label and value. */
export default function ReservationDetails({
  reservation,
}: {
  reservation: ReservationSummary;
}) {
  const { date, time, partySize, name, email, phone, note } = reservation;
  const details = [
    ["Date", formatDay(date)],
    ["Heure", formatTime(time)],
    ["Personnes", String(partySize)],
    ["Nom", name],
    ["E-mail", email],
    ["Téléphone", phone],
    ["Note", note],
  ].filter(([, value]) => value);

  return (
    <dl className="mt-10 space-y-3 text-lg break-words">
      {details.map(([label, value]) => (
        <div key={label} className="grid grid-cols-[7rem_1fr] gap-4">
          <dt className="text-muted-foreground">{label}</dt>
          <dd
            className={`min-w-0 font-medium whitespace-pre-line ${label === "Heure" || label === "Téléphone" ? "tabular-nums" : ""}`}
          >
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
