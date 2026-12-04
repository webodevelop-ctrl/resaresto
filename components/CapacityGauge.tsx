type CapacityGaugeProps = {
  /** Couverts des réservations non annulées pour une date et un créneau. */
  booked: number;
  /** Capacité du créneau ; 0 le ferme. */
  capacity: number;
};

export default function CapacityGauge({
  booked,
  capacity,
}: CapacityGaugeProps) {
  // A lowered capacity keeps existing reservations, so booked may exceed it.
  const ratio = capacity > 0 ? Math.min(booked / capacity, 1) : 0;
  const status =
    capacity === 0 ? "Fermé" : booked >= capacity ? "Complet" : null;

  return (
    <div>
      <p className="flex items-baseline justify-between gap-4">
        <span className="tabular-nums">
          {booked} / {capacity} couverts
        </span>
        {status && <span className="font-extrabold">{status}</span>}
      </p>
      {/* Decorative: the text above already says everything. */}
      <div aria-hidden="true" className="bg-foreground/15 mt-2 h-2">
        <div
          className="bg-foreground h-full"
          style={{ width: `${ratio * 100}%` }}
        />
      </div>
    </div>
  );
}
