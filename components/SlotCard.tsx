import CapacityGauge from "@/components/CapacityGauge";
import { BUTTON_PRIMARY, BUTTON_SECONDARY } from "@/components/styles";
import { bookedCovers, formatTime } from "@/lib/dashboard/day";
import type { Reservation } from "@/lib/reservations/repository";
import { type Status, transitionError } from "@/lib/reservations/status";

type SlotCardProps = {
  /** "HH:MM". */
  time: string;
  capacity: number;
  /** Every reservation of this date and slot, cancelled ones included. */
  reservations: Reservation[];
  /** Today in Paris, "YYYY-MM-DD". */
  today: string;
  /** The parent calls the API; for "cancelled" it first sets `confirmingId`. */
  onStatusChange: (reservation: Reservation, status: Status) => void;
  /** Reservation whose cancellation is waiting for a confirmation. */
  confirmingId?: number | null;
  onConfirmCancel?: (reservation: Reservation) => void;
  onKeep?: (reservation: Reservation) => void;
  /** Reservation being saved. */
  pendingId?: number | null;
};

const STATUS_LABELS: Record<Status, string> = {
  confirmed: "Confirmée",
  arrived: "Arrivé",
  no_show: "Absent",
  cancelled: "Annulée",
};

const ACTIONS = [
  { status: "arrived", label: "Arrivé" },
  { status: "no_show", label: "Absent" },
  { status: "cancelled", label: "Annuler" },
  // Only allowed from "arrived" or "no_show": corrects a mistake.
  { status: "confirmed", label: "Remettre en confirmée" },
] as const;

// A stable ref: it runs when the button appears, not on every refresh.
const focusOnMount = (element: HTMLButtonElement | null) => element?.focus();

export default function SlotCard({
  time,
  capacity,
  reservations,
  today,
  onStatusChange,
  confirmingId,
  onConfirmCancel,
  onKeep,
  pendingId,
}: SlotCardProps) {
  const headingId = `slot-${time.replace(":", "")}`;

  return (
    <section aria-labelledby={headingId}>
      <h3 id={headingId} className="text-2xl font-extrabold tabular-nums">
        {formatTime(time)}
      </h3>
      <div className="mt-2">
        <CapacityGauge
          booked={bookedCovers(reservations)}
          capacity={capacity}
        />
      </div>

      {reservations.length === 0 ? (
        <p className="text-muted-foreground mt-3">Aucune réservation.</p>
      ) : (
        <ul className="mt-6 space-y-8">
          {reservations.map((reservation) => {
            const { id, name, status: current } = reservation;
            const actions = ACTIONS.filter(
              ({ status }) =>
                !transitionError(current, status, reservation.date, today),
            );
            const cancelled = current === "cancelled";

            return (
              <li
                key={id}
                id={`reservation-${id}`}
                // Receives the focus when its buttons change.
                tabIndex={-1}
                className="break-words"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <p
                    className={`min-w-0 text-xl font-medium ${cancelled ? "text-muted-foreground line-through" : ""}`}
                  >
                    {name}
                  </p>
                  <p className="shrink-0 font-extrabold tabular-nums">
                    {reservation.partySize}{" "}
                    {reservation.partySize > 1 ? "couverts" : "couvert"}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-x-4">
                  <a
                    href={`tel:${reservation.phone.replace(/[^\d+]/g, "")}`}
                    className="inline-flex min-h-11 items-center tabular-nums underline underline-offset-4"
                  >
                    {reservation.phone}
                  </a>
                  <p
                    className={
                      current === "confirmed"
                        ? "text-muted-foreground"
                        : "font-extrabold"
                    }
                  >
                    {STATUS_LABELS[current]}
                  </p>
                </div>
                {reservation.note && (
                  <p className="text-muted-foreground">{reservation.note}</p>
                )}

                {confirmingId === id ? (
                  <div className="mt-3">
                    <p className="font-medium">
                      Annuler la réservation de {name} ? C’est définitif.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-3">
                      <button
                        type="button"
                        disabled={pendingId === id}
                        onClick={() => onConfirmCancel?.(reservation)}
                        className={BUTTON_PRIMARY}
                      >
                        Oui, annuler
                      </button>
                      <button
                        ref={focusOnMount}
                        type="button"
                        onClick={() => onKeep?.(reservation)}
                        className={BUTTON_SECONDARY}
                      >
                        Garder
                      </button>
                    </div>
                  </div>
                ) : (
                  actions.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-3">
                      {actions.map(({ status, label }) => (
                        <button
                          key={status}
                          type="button"
                          disabled={pendingId === id}
                          // Several rows carry the same labels.
                          aria-label={`${label} : ${name}`}
                          onClick={() => onStatusChange(reservation, status)}
                          className={
                            status === "arrived"
                              ? BUTTON_PRIMARY
                              : BUTTON_SECONDARY
                          }
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  )
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
