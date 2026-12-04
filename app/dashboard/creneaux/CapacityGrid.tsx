"use client";

import { type FormEvent, useEffect, useState } from "react";
import ErrorMessage from "@/components/ErrorMessage";
import { BUTTON_PRIMARY, BUTTON_SECONDARY, FIELD } from "@/components/styles";
import { api } from "@/lib/dashboard/api";
import { formatTime } from "@/lib/dashboard/day";
import type { Slot } from "@/lib/slots/repository";
import { CAPACITY_MAX } from "@/lib/slots/validation";

// ISO weekdays the restaurant opens.
const DAYS = [
  { weekday: 2, name: "Mardi" },
  { weekday: 3, name: "Mercredi" },
  { weekday: 4, name: "Jeudi" },
  { weekday: 5, name: "Vendredi" },
  { weekday: 6, name: "Samedi" },
];

const isCapacity = (text: string) =>
  /^\d+$/.test(text) && Number(text) <= CAPACITY_MAX;

export default function CapacityGrid() {
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [attempt, setAttempt] = useState(0);
  /** Typed values that differ from the saved ones, by slot id. */
  const [edits, setEdits] = useState<Record<number, string>>({});
  // Phones show one day at a time.
  const [shown, setShown] = useState(2);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let stale = false;
    void api<{ slots: Slot[] }>("/api/slots").then((result) => {
      if (stale) return;
      if (result.ok) setSlots(result.data.slots);
      setError(result.ok ? null : result.error);
    });
    return () => {
      stale = true;
    };
  }, [attempt]);

  const changes = Object.keys(edits).length;

  useEffect(() => {
    if (!changes) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [changes]);

  function edit(slot: Slot, value: string) {
    setMessage("");
    setError(null);
    setEdits((previous) => {
      const next = { ...previous, [slot.id]: value };
      if (value === String(slot.capacity)) delete next[slot.id];
      return next;
    });
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!Object.values(edits).every(isCapacity)) {
      return setError(
        `La capacité doit être un nombre entier de 0 à ${CAPACITY_MAX}.`,
      );
    }
    setPending(true);
    setError(null);
    const result = await api<{ slots: Slot[] }>("/api/slots", {
      method: "PUT",
      body: {
        slots: Object.entries(edits).map(([id, value]) => ({
          id: Number(id),
          capacity: Number(value),
        })),
      },
    });
    if (result.ok) {
      setSlots(result.data.slots);
      setEdits({});
      setMessage("Capacités enregistrées.");
    } else {
      setError(result.error);
    }
    setPending(false);
  }

  if (!slots) {
    return (
      <div className="mt-8 space-y-4">
        <ErrorMessage message={error} />
        {error ? (
          <button
            type="button"
            onClick={() => {
              setError(null);
              setAttempt(attempt + 1);
            }}
            className={BUTTON_SECONDARY}
          >
            Réessayer
          </button>
        ) : (
          <div role="status">
            <p className="sr-only">Chargement des capacités…</p>
            <div className="bg-foreground/10 h-96" />
          </div>
        )}
      </div>
    );
  }

  const times = [...new Set(slots.map((slot) => slot.time))].sort();
  const column = (weekday: number) =>
    weekday === shown ? "" : "hidden md:table-cell";

  return (
    <form method="post" noValidate onSubmit={submit} className="mt-8">
      <div
        role="group"
        aria-label="Jour affiché"
        className="grid grid-cols-5 gap-1 md:hidden"
      >
        {DAYS.map(({ weekday, name }) => {
          const modified = slots.some(
            (slot) => slot.weekday === weekday && slot.id in edits,
          );
          return (
            <button
              key={weekday}
              type="button"
              aria-pressed={shown === weekday}
              aria-label={modified ? `${name}, modifié` : name}
              onClick={() => setShown(weekday)}
              className="bg-foreground/10 aria-pressed:bg-foreground aria-pressed:text-background min-h-12 font-extrabold"
            >
              {name.slice(0, 3)}.{modified && " *"}
            </button>
          );
        })}
      </div>

      <table className="mt-4 w-full table-fixed border-separate border-spacing-x-0 border-spacing-y-2">
        <caption className="sr-only">
          Capacité en couverts par jour et par heure
        </caption>
        <thead>
          <tr>
            <th scope="col" className="w-20 text-left font-extrabold">
              Heure
            </th>
            {DAYS.map(({ weekday, name }) => (
              <th
                key={weekday}
                scope="col"
                className={`px-1 text-left font-extrabold ${column(weekday)}`}
              >
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {times.map((time, row) => {
            // The gap between lunch and dinner.
            const dinner = time >= "17:00" && times[row - 1] < "17:00";
            const gap = dinner ? "pt-6" : "";
            return (
              <tr key={time}>
                <th
                  scope="row"
                  className={`h-12 text-left align-bottom leading-[3rem] font-medium tabular-nums ${gap}`}
                >
                  {formatTime(time)}
                </th>
                {DAYS.map(({ weekday, name }) => {
                  const slot = slots.find(
                    (s) => s.weekday === weekday && s.time === time,
                  );
                  if (!slot) return <td key={weekday} />;
                  const value = edits[slot.id] ?? String(slot.capacity);
                  return (
                    <td
                      key={weekday}
                      className={`px-1 align-bottom ${gap} ${column(weekday)}`}
                    >
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={CAPACITY_MAX}
                        aria-label={`${name} ${formatTime(time)}, couverts`}
                        aria-invalid={!isCapacity(value)}
                        value={value}
                        onChange={(event) => edit(slot, event.target.value)}
                        className={`${FIELD} scroll-mb-44 aria-invalid:border-foreground tabular-nums aria-invalid:border-2 aria-invalid:border-dashed ${slot.id in edits ? "!bg-foreground/10 !font-extrabold" : ""}`}
                      />
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Slightly wider than the grid, to cover the focus outlines under it. */}
      <div className="bg-muted sticky bottom-0 -mx-2 space-y-2 px-2 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <ErrorMessage message={error} />
        <p role="status" className="font-extrabold empty:hidden">
          {message}
        </p>
        {changes > 0 && (
          <p className="text-muted-foreground">
            {changes} {changes > 1 ? "valeurs modifiées" : "valeur modifiée"}
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={!changes || pending}
            className={BUTTON_PRIMARY}
          >
            {pending ? "Enregistrement…" : "Enregistrer"}
          </button>
          {changes > 0 && (
            <button
              type="button"
              onClick={() => {
                setEdits({});
                setError(null);
              }}
              className={BUTTON_SECONDARY}
            >
              Rétablir
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
