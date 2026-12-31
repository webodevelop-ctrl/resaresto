import type { ReactNode } from "react";
import { getRemaining } from "@/lib/service";
import { cn } from "@/lib/utils";

type CapacityGaugeProps = {
  /** What the gauge measures, such as the time of the slot. */
  title?: ReactNode;
  /** Covers of the non-cancelled reservations of one slot, on one date. */
  booked: number;
  /** Capacity of the slot; 0 means it cannot be booked. */
  capacity: number;
  className?: string;
};

export function formatRemaining(booked: number, capacity: number): string {
  if (capacity === 0) return "Non réservable";
  const remaining = getRemaining(capacity, booked);
  if (remaining === 0) return "Complet";
  return remaining === 1 ? "1 place restante" : `${remaining} places restantes`;
}

/**
 * How full a slot is. The text says it all: the bar is only decorative.
 * Made of spans, to fit inside a button.
 */
export default function CapacityGauge({
  title,
  booked,
  capacity,
  className,
}: CapacityGaugeProps) {
  const percent =
    booked >= capacity ? 100 : Math.round((booked / capacity) * 100);

  const remaining = formatRemaining(booked, capacity);
  const covers = `${booked} / ${capacity} ${capacity > 1 ? "couverts" : "couvert"}`;

  return (
    <span className={cn("flex flex-col gap-2 md:gap-2.5", className)}>
      <span className="flex items-end justify-between gap-4">
        {title ?? <span className="font-semibold">{covers}</span>}
        {title ? (
          // One line, so that a whole service fits on a phone.
          <span className="text-muted-foreground">
            <span className="font-semibold text-foreground">{covers}</span>
            <span
              className={cn(
                getRemaining(capacity, booked) > 0 && "max-md:sr-only",
              )}
            >
              {" · "}
              {remaining}
            </span>
          </span>
        ) : (
          <span className="text-sm text-muted-foreground">{remaining}</span>
        )}
      </span>
      <span
        aria-hidden="true"
        className="block h-2.5 overflow-hidden rounded-full bg-border"
      >
        <span
          className={cn(
            "block h-full rounded-full bg-foreground transition-[width] duration-200 ease-out motion-reduce:transition-none",
            capacity === 0 && "opacity-50",
          )}
          style={{ width: `${percent}%` }}
        />
      </span>
    </span>
  );
}
