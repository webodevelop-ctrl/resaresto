import { ChevronDown } from "lucide-react";
import { useId } from "react";
import CapacityGauge from "@/components/CapacityGauge";
import { Button } from "@/components/ui/button";
import { formatReceivedAt, formatTime } from "@/lib/booking";
import type { Reservation, ReservationStatus } from "@/lib/reservations";
import { countBooked } from "@/lib/service";
import { cn } from "@/lib/utils";

export type SlotReservation = Pick<
  Reservation,
  "id" | "name" | "partySize" | "phone" | "note" | "status"
> & {
  /** A Date on the first render, then ISO text once refreshed by the API. */
  createdAt: Date | string;
};

type RowActions = {
  onStatusChange: (id: number, status: ReservationStatus) => void;
  /** Asks to confirm a cancellation, which is final; null gives it up. */
  onConfirmingChange: (id: number | null) => void;
};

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

const ACTION_CLASSES = "h-11 px-4 text-base";
const PRESSED_CLASSES =
  "aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:bg-clip-border aria-pressed:text-background aria-pressed:hover:bg-foreground/85 aria-pressed:hover:text-background";

/** The id of the button that asks to cancel, to give it the focus back. */
export function getCancelButtonId(id: number): string {
  return `cancel-${id}`;
}

function ReservationActions({
  reservation: { id, name, status },
  isPending,
  isConfirming,
  onStatusChange,
  onConfirmingChange,
}: RowActions & {
  reservation: SlotReservation;
  isPending: boolean;
  isConfirming: boolean;
}) {
  if (isConfirming) {
    return (
      <div role="group" aria-label={`Annuler la réservation de ${name}`}>
        <p className="font-medium">Annuler cette réservation&nbsp;?</p>
        <div className="mt-2 flex gap-2">
          <Button
            disabled={isPending}
            onClick={() => onStatusChange(id, "cancelled")}
            className={cn(
              ACTION_CLASSES,
              "bg-foreground text-background hover:bg-foreground/85",
            )}
          >
            Oui, annuler
          </Button>
          <Button
            autoFocus
            variant="outline"
            disabled={isPending}
            onClick={() => onConfirmingChange(null)}
            className={ACTION_CLASSES}
          >
            Non, garder
          </Button>
        </div>
      </div>
    );
  }

  // Pressing the current status again corrects a mistake: back to "booked".
  function toggle(target: "arrived" | "no_show") {
    onStatusChange(id, status === target ? "booked" : target);
  }

  return (
    <div
      role="group"
      aria-label={`Réservation de ${name}`}
      className="flex gap-2"
    >
      <Button
        variant="outline"
        aria-pressed={status === "arrived"}
        disabled={isPending}
        onClick={() => toggle("arrived")}
        className={cn(ACTION_CLASSES, PRESSED_CLASSES)}
      >
        Arrivé
      </Button>
      <Button
        variant="outline"
        aria-pressed={status === "no_show"}
        disabled={isPending}
        onClick={() => toggle("no_show")}
        className={cn(ACTION_CLASSES, PRESSED_CLASSES)}
      >
        Absent
      </Button>
      {/* The API refuses to cancel an arrived or absent customer. */}
      {status === "booked" && (
        <Button
          id={getCancelButtonId(id)}
          variant="ghost"
          disabled={isPending}
          onClick={() => onConfirmingChange(id)}
          className={cn(ACTION_CLASSES, "ml-auto")}
        >
          Annuler
        </Button>
      )}
    </div>
  );
}

function ReservationRow({
  error,
  ...actions
}: React.ComponentProps<typeof ReservationActions> & { error?: string }) {
  const { name, partySize, phone, note, status, createdAt } =
    actions.reservation;
  const isCancelled = status === "cancelled";

  return (
    <li className="flex flex-col gap-3 border-t py-4">
      <div className={cn(isCancelled && "text-muted-foreground")}>
        <p className="flex justify-between gap-4 text-lg leading-snug font-semibold">
          <span className="min-w-0 wrap-anywhere">{name}</span>
          <span className="shrink-0">
            {partySize}{" "}
            <abbr
              title={partySize > 1 ? "personnes" : "personne"}
              className="no-underline"
            >
              pers.
            </abbr>
          </span>
        </p>
        <p className="flex justify-between gap-4 text-muted-foreground">
          <a
            href={`tel:${phone.replace(/[^\d+]/g, "")}`}
            className="-my-2.5 py-2.5 text-foreground underline underline-offset-4 focus-mark"
          >
            {phone}
          </a>
          {isCancelled && <span>Annulée</span>}
        </p>
        {note && (
          <p className="mt-1 wrap-anywhere whitespace-pre-line">{note}</p>
        )}
        <p className="mt-1 text-sm text-muted-foreground">
          Reçue le {formatReceivedAt(createdAt)}
        </p>
      </div>
      {!isCancelled && <ReservationActions {...actions} />}
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
    </li>
  );
}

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
