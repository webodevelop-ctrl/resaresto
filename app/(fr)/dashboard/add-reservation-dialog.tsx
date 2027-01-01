"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { callApi, type ApiFailure } from "@/lib/api-client";
import {
  DINNER_TIMES,
  formatDay,
  formatTime,
  listBookableDays,
  LUNCH_TIMES,
  suggestBookingDay,
} from "@/lib/booking";
import type { Reservation } from "@/lib/reservations";
import { countBooked, getRemaining, getService } from "@/lib/service";
import type { Slot } from "@/lib/slots";
import {
  focusFirstError,
  FormDialog,
  FormField,
  INPUT_CLASSES,
  Select,
} from "./form-controls";

/** The seats left at each time of one day. */
type Availability = { date: string; remaining: Map<string, number> };

async function loadAvailability(date: string): Promise<Availability | null> {
  const [slots, reservations] = await Promise.all([
    callApi<Slot[]>("/api/slots"),
    callApi<Reservation[]>(`/api/reservations?date=${date}`),
  ]);
  if (!slots.ok || !reservations.ok) return null;
  return {
    date,
    remaining: new Map(
      slots.data.map(({ time, capacity }) => [
        time,
        getRemaining(
          capacity,
          countBooked(reservations.data.filter((item) => item.time === time)),
        ),
      ]),
    ),
  };
}

function formatSeats(count: number): string {
  if (count === 0) return "complet";
  return count === 1 ? "1 place" : `${count} places`;
}

export function AddReservationDialog({
  defaultDate,
  onClose,
  onAdded,
}: {
  defaultDate: string;
  onClose: () => void;
  onAdded: (reservation: Reservation) => void;
}) {
  const [days] = useState(() => listBookableDays());
  const [date, setDate] = useState(() => suggestBookingDay(defaultDate) ?? "");
  const [time, setTime] = useState("");
  const [partySize, setPartySize] = useState("2");
  const [loaded, setLoaded] = useState<Availability | null>(null);
  const [failure, setFailure] = useState<ApiFailure | null>(null);
  const [pending, setPending] = useState(false);

  // Seats loaded for another day say nothing about this one.
  const remaining = loaded?.date === date ? loaded.remaining : null;
  const times = remaining
    ? [...remaining.keys()]
    : [...LUNCH_TIMES, ...DINNER_TIMES];

  useEffect(() => {
    if (!date) return;
    let isCurrent = true;
    void loadAvailability(date).then((availability) => {
      if (isCurrent && availability) setLoaded(availability);
    });
    return () => {
      isCurrent = false;
    };
  }, [date]);

  /** Shows the latest seats before sending. The API has the final say. */
  async function checkSeats(): Promise<ApiFailure | null> {
    if (!date) return null; // The API asks for it.
    const latest = await loadAvailability(date);
    if (!latest) {
      return {
        ok: false,
        error: "Les places n'ont pas pu être vérifiées. Réessayez.",
        fields: {},
      };
    }
    setLoaded(latest);
    const seats = latest.remaining.get(time);
    if (seats === undefined || Number(partySize) <= seats) return null;
    return {
      ok: false,
      error: "Saisie invalide.",
      fields: {
        time:
          seats === 0
            ? "Ce créneau est complet. Choisissez-en un autre."
            : `Il ne reste que ${formatSeats(seats)} à ${formatTime(time)}.`,
      },
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setPending(true);
    setFailure(null);
    const result =
      (await checkSeats()) ??
      (await callApi<Reservation>("/api/reservations", {
        method: "POST",
        body: {
          date,
          time,
          partySize: Number(partySize),
          name: data.get("name"),
          phone: data.get("phone"),
          email: data.get("email"),
          note: data.get("note"),
        },
      }));
    if (result.ok) {
      onAdded(result.data);
      return;
    }
    setPending(false);
    setFailure(result);
    focusFirstError(form);
  }

  function renderTimes(service: "lunch" | "dinner") {
    return times
      .filter((item) => getService(item) === service)
      .map((item) => {
        const seats = remaining?.get(item);
        return (
          <option
            key={item}
            value={item}
            // The chosen time stays selectable, so as not to vanish.
            disabled={
              seats !== undefined &&
              item !== time &&
              (seats === 0 || seats < Number(partySize))
            }
          >
            {formatTime(item)}
            {seats !== undefined && ` · ${formatSeats(seats)}`}
          </option>
        );
      });
  }

  return (
    <FormDialog title="Ajouter une réservation" onClose={onClose}>
      <form method="post" noValidate onSubmit={handleSubmit}>
        <FieldGroup>
          <FormField name="date" label="Jour" error={failure?.fields.date}>
            {(control) => (
              <Select
                {...control}
                value={date}
                onChange={(event) => setDate(event.target.value)}
              >
                <option value="" disabled>
                  Choisir
                </option>
                {days.map((day) => (
                  <option key={day} value={day}>
                    {formatDay(day)}
                  </option>
                ))}
              </Select>
            )}
          </FormField>
          <div className="grid grid-cols-[1fr_1.6fr] gap-4">
            <FormField
              name="partySize"
              label="Personnes"
              error={failure?.fields.partySize}
            >
              {(control) => (
                <Input
                  {...control}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  value={partySize}
                  onChange={(event) => setPartySize(event.target.value)}
                  className={INPUT_CLASSES}
                />
              )}
            </FormField>
            <FormField name="time" label="Heure" error={failure?.fields.time}>
              {(control) => (
                <Select
                  {...control}
                  value={time}
                  onChange={(event) => setTime(event.target.value)}
                >
                  <option value="" disabled>
                    Choisir
                  </option>
                  <optgroup label="Midi">{renderTimes("lunch")}</optgroup>
                  <optgroup label="Soir">{renderTimes("dinner")}</optgroup>
                </Select>
              )}
            </FormField>
          </div>
          <FormField name="name" label="Nom" error={failure?.fields.name}>
            {(control) => (
              <Input
                {...control}
                autoComplete="off"
                className={INPUT_CLASSES}
              />
            )}
          </FormField>
          <FormField
            name="phone"
            label="Téléphone"
            error={failure?.fields.phone}
          >
            {(control) => (
              <Input
                {...control}
                type="tel"
                autoComplete="off"
                className={INPUT_CLASSES}
              />
            )}
          </FormField>
          <FormField
            name="email"
            label="E-mail (facultatif)"
            error={failure?.fields.email}
          >
            {(control) => (
              <Input
                {...control}
                type="email"
                autoComplete="off"
                className={INPUT_CLASSES}
              />
            )}
          </FormField>
          <FormField
            name="note"
            label="Note (facultatif)"
            error={failure?.fields.note}
          >
            {(control) => (
              <Input
                {...control}
                autoComplete="off"
                className={INPUT_CLASSES}
              />
            )}
          </FormField>
          {failure && Object.keys(failure.fields).length === 0 && (
            <p role="alert" className="text-destructive">
              {failure.error}
            </p>
          )}
          <Button
            type="submit"
            disabled={pending}
            className="h-14 text-lg font-semibold"
          >
            {pending ? "Enregistrement…" : "Enregistrer la réservation"}
          </Button>
        </FieldGroup>
      </form>
    </FormDialog>
  );
}
