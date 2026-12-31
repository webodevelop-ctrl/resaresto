"use client";

import { Minus, Plus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { CAPACITY_MAX } from "@/app/api/slots/validation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { callApi } from "@/lib/api-client";
import { formatTime } from "@/lib/booking";
import { getService } from "@/lib/service";
import type { Slot } from "@/lib/slots";
import { PAGE_ACTION_CLASSES } from "../form-controls";

const SERVICES = [
  { id: "lunch", label: "Midi" },
  { id: "dinner", label: "Soir" },
] as const;

/** Returns null unless the text is an integer from 0 to 999. */
function parseCapacity(text: string): number | null {
  return /^\d{1,3}$/.test(text.trim()) ? Number(text) : null;
}

function CapacityRow({
  time,
  value,
  error,
  onChange,
}: {
  time: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  const label = formatTime(time);
  const inputId = `capacity-${time}`;
  const capacity = parseCapacity(value);
  const message =
    error ??
    (capacity === null ? `Saisissez un nombre de 0 à ${CAPACITY_MAX}.` : null);

  return (
    <li className="border-b py-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <label
            htmlFor={inputId}
            className="block text-3xl display [font-stretch:112%]"
          >
            {label}
            <span className="sr-only">, nombre de couverts</span>
          </label>
          {capacity === 0 && (
            <p className="mt-1 text-sm text-muted-foreground">Non réservable</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            aria-label={`Un couvert de moins à ${label}`}
            disabled={capacity === null || capacity === 0}
            onClick={() => onChange(String((capacity ?? 0) - 1))}
            className="size-12"
          >
            <Minus aria-hidden="true" className="size-5" />
          </Button>
          <Input
            id={inputId}
            inputMode="numeric"
            autoComplete="off"
            maxLength={3}
            value={value}
            aria-invalid={message !== null}
            aria-describedby={message ? `${inputId}-message` : undefined}
            onChange={(event) => onChange(event.target.value)}
            className="h-12 w-16 text-center text-xl font-semibold md:text-xl"
          />
          <Button
            variant="outline"
            aria-label={`Un couvert de plus à ${label}`}
            disabled={capacity === null || capacity === CAPACITY_MAX}
            onClick={() => onChange(String((capacity ?? 0) + 1))}
            className="size-12"
          >
            <Plus aria-hidden="true" className="size-5" />
          </Button>
        </div>
      </div>
      {message && (
        <p
          id={`${inputId}-message`}
          role="alert"
          className="mt-2 text-right text-destructive"
        >
          {message}
        </p>
      )}
    </li>
  );
}

export function CapacityEditor({ initialSlots }: { initialSlots: Slot[] }) {
  const [slots, setSlots] = useState(initialSlots);
  // What was typed, for the slots that were touched.
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [errors, setErrors] = useState<Record<number, string>>({});
  const [pending, setPending] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const changed = slots.filter(
    ({ id, capacity }) =>
      drafts[id] !== undefined && parseCapacity(drafts[id]) !== capacity,
  );
  const isValid = changed.every(({ id }) => parseCapacity(drafts[id]) !== null);

  function handleChange(id: number, value: string) {
    setIsSaved(false);
    setDrafts((current) => ({ ...current, [id]: value }));
    setErrors((current) => {
      const others = { ...current };
      delete others[id];
      return others;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || changed.length === 0 || !isValid) return;
    setPending(true);
    setErrors({});
    const results = await Promise.all(
      changed.map(async ({ id }) => ({
        id,
        result: await callApi<Slot>(`/api/slots/${id}`, {
          method: "PATCH",
          body: { capacity: parseCapacity(drafts[id]) },
        }),
      })),
    );
    // Each slot is saved on its own: keep what failed as it was typed.
    const saved = new Map<number, Slot>();
    const failed: Record<number, string> = {};
    for (const { id, result } of results) {
      if (result.ok) saved.set(id, result.data);
      else failed[id] = result.fields.capacity ?? result.error;
    }
    setSlots((current) => current.map((slot) => saved.get(slot.id) ?? slot));
    setDrafts((current) =>
      Object.fromEntries(
        Object.entries(current).filter(([id]) => !saved.has(Number(id))),
      ),
    );
    setErrors(failed);
    setIsSaved(saved.size === results.length);
    setPending(false);
  }

  return (
    <main className="px-4 pt-3 pb-28 md:px-10 md:pt-8 md:pb-16">
      <form onSubmit={handleSubmit}>
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 md:min-h-24">
          <div>
            <h1 className="text-4xl display md:text-5xl">Créneaux</h1>
            <p className="mt-3 max-w-[52ch] text-lg text-muted-foreground">
              Couverts par créneau, pour toutes les dates. À 0, l&apos;horaire
              n&apos;est plus réservable. Les réservations déjà prises sont
              conservées.
            </p>
          </div>
          {changed.length > 0 && (
            <Button
              type="submit"
              disabled={pending || !isValid}
              className={PAGE_ACTION_CLASSES}
            >
              {pending
                ? "Enregistrement…"
                : `Enregistrer ${changed.length} ${changed.length > 1 ? "créneaux" : "créneau"}`}
            </Button>
          )}
          <p role="status" className="empty:hidden">
            {isSaved && "Capacités enregistrées."}
          </p>
        </div>
        <fieldset
          disabled={pending}
          className="mt-8 grid gap-y-10 lg:grid-cols-2 lg:gap-x-20"
        >
          <legend className="sr-only">Capacité des créneaux</legend>
          {SERVICES.map(({ id: service, label }) => (
            <section key={service} aria-labelledby={`slots-${service}`}>
              <h2
                id={`slots-${service}`}
                className="border-b pb-3 text-2xl font-semibold tracking-tight"
              >
                {label}
              </h2>
              <ul>
                {slots
                  .filter(({ time }) => getService(time) === service)
                  .map(({ id, time, capacity }) => (
                    <CapacityRow
                      key={id}
                      time={time}
                      value={drafts[id] ?? String(capacity)}
                      error={errors[id]}
                      onChange={(value) => handleChange(id, value)}
                    />
                  ))}
              </ul>
            </section>
          ))}
        </fieldset>
      </form>
    </main>
  );
}
