import { ChevronDown } from "lucide-react";
import { useId } from "react";
import CapacityGauge from "@/components/CapacityGauge";
import ReservationRow, {
  type RowActions,
  type SlotReservation,
} from "@/components/ReservationRow";
import { formatTime } from "@/lib/booking";
import { countBooked } from "@/lib/service";
import { cn } from "@/lib/utils";

// The pages that show the card find here what they need about its rows.
export {
  getCancelButtonId,
  type SlotReservation,
} from "@/components/ReservationRow";

type SlotCardProps = RowActions & {
  /** "20:00" */
  time: string;
  capacity: number;
  /** The reservations of this slot, on one date, cancelled ones included. */
  reservations: readonly SlotReservation[];
  isOpen: boolean;
  onToggle: () => void;
  /** The reservation whose cancellation is waiting for a confirmation. */
  confirmingId?: number | null;
  /** Reservations being saved: their buttons are disabled. */
  pendingIds?: readonly number[];
  /** The last change that failed. */
  failure?: { id: number; message: string } | null;
};

/**
 * One slot of the service: its time and how full it is, then its reservations
 * once unfolded.
 */
export default function SlotCard({
  time,
  capacity,
  reservations,
  isOpen,
  onToggle,
  confirmingId = null,
  pendingIds = [],
  failure = null,
  onStatusChange,
  onConfirmingChange,
}: SlotCardProps) {
  const panelId = useId();
  // Cancelled reservations go last: nothing is left to do about them.
  const sorted = [...reservations].sort(
    (a, b) =>
      Number(a.status === "cancelled") - Number(b.status === "cancelled"),
  );

  return (
    <article className="border-b">
      <h3>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onToggle}
          className="group w-full cursor-pointer py-3 text-left outline-none focus-visible:rounded-lg focus-visible:ring-3 focus-visible:ring-ring md:py-4"
        >
          <CapacityGauge
            booked={countBooked(reservations)}
            capacity={capacity}
            title={
              <span className="flex items-center gap-1.5 text-3xl display [font-stretch:112%]">
                {formatTime(time)}
                <ChevronDown
                  aria-hidden="true"
                  className={cn(
                    "size-5 text-muted-foreground transition-transform duration-200 group-hover:text-foreground motion-reduce:transition-none",
                    isOpen && "rotate-180",
                  )}
                />
              </span>
            }
          />
        </button>
      </h3>
      <div id={panelId} hidden={!isOpen}>
        {sorted.length === 0 ? (
          <p className="pb-5 text-muted-foreground">Aucune réservation</p>
        ) : (
          <ul>
            {sorted.map((reservation) => (
              <ReservationRow
                key={reservation.id}
                reservation={reservation}
                isPending={pendingIds.includes(reservation.id)}
                isConfirming={confirmingId === reservation.id}
                error={
                  failure?.id === reservation.id ? failure.message : undefined
                }
                onStatusChange={onStatusChange}
                onConfirmingChange={onConfirmingChange}
              />
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
