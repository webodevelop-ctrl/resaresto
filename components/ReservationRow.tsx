import { Button } from "@/components/ui/button";
import { formatReceivedAt } from "@/lib/booking";
import type { Reservation, ReservationStatus } from "@/lib/reservations";
import { cn } from "@/lib/utils";

export type SlotReservation = Pick<
  Reservation,
  "id" | "name" | "partySize" | "phone" | "note" | "status"
> & {
  /** A Date on the first render, then ISO text once refreshed by the API. */
  createdAt: Date | string;
};

export type RowActions = {
  onStatusChange: (id: number, status: ReservationStatus) => void;
  /** Asks to confirm a cancellation, which is final; null gives it up. */
  onConfirmingChange: (id: number | null) => void;
};

type ReservationRowProps = RowActions & {
  reservation: SlotReservation;
  /** Being saved: its buttons are disabled. */
  isPending: boolean;
  /** Its cancellation is waiting for a confirmation. */
  isConfirming: boolean;
  /** Why its last change failed. */
  error?: string;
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
}: Omit<ReservationRowProps, "error">) {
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

/**
 * One reservation of a slot: who comes, how many they are and their phone,
 * then what the team can do about it.
 */
export default function ReservationRow({
  error,
  ...actions
}: ReservationRowProps) {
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
