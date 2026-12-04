"use client";

import { type FormEvent, useState } from "react";
import ErrorMessage from "@/components/ErrorMessage";
import { BUTTON_PRIMARY, BUTTON_SECONDARY, FIELD } from "@/components/styles";
import { api } from "@/lib/dashboard/api";
import {
  formatDay,
  formatTime,
  placesLeft,
  slotsOfDate,
} from "@/lib/dashboard/day";
import { usePolled } from "@/lib/dashboard/usePolled";
import {
  addDays,
  BOOKING_WINDOW_DAYS,
  bookingDateError,
  isDate,
} from "@/lib/reservations/dates";
import type { Reservation } from "@/lib/reservations/repository";
import {
  NAME_MAX,
  NOTE_MAX,
  validateReservation,
} from "@/lib/reservations/validation";
import type { Slot } from "@/lib/slots/repository";

type Props = {
  today: string;
  shownDate: string;
  slots: Slot[];
  onCancel: () => void;
  onCreated: (reservation: Reservation, summary: string) => void;
};

/** The shown day when it can be booked, else the next one that can. */
function firstBookable(date: string, today: string) {
  let day =
    date < today || date > addDays(today, BOOKING_WINDOW_DAYS) ? today : date;
  while (bookingDateError(day, today)) day = addDays(day, 1);
  return day;
}

const places = (count: number) => `${count} ${count > 1 ? "places" : "place"}`;

// Opening the form moves the focus into it. Stable, so it runs once.
const focusOnMount = (element: HTMLInputElement | null) => element?.focus();

export default function NewReservationForm({
  today,
  shownDate,
  slots,
  onCancel,
  onCreated,
}: Props) {
  const [date, setDate] = useState(() => firstBookable(shownDate, today));
  const [time, setTime] = useState("");
  const [partySize, setPartySize] = useState("2");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const url = `/api/reservations?date=${date}`;
  const day = usePolled<{ reservations: Reservation[] }>(url);
  const reservations = day.data?.reservations;
  const dateError = bookingDateError(date, today);
  const choices = dateError ? [] : slotsOfDate(slots, date);
  const size = Number(partySize) || 1;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body = {
      date,
      time,
      partySize: Number(partySize),
      name: form.get("name"),
      phone: form.get("phone"),
      email: form.get("email"),
      note: form.get("note"),
    };
    if (!dateError && !time) return setError("Choisissez un créneau.");
    // The server's own rules, to answer before sending.
    const checked = validateReservation(body, "phone", today);
    if (!checked.ok) return setError(checked.error);

    setPending(true);
    setError(null);
    const fail = (message: string) => {
      setError(message);
      setPending(false);
    };

    // Read again just before sending: the slot may have filled up, and this
    // says how many places are left. The API has the final word on capacity.
    const fresh = await api<{ reservations: Reservation[] }>(url);
    if (!fresh.ok) return fail(fresh.error);
    const slot = choices.find((choice) => choice.time === time);
    if (!slot) return fail("Créneau invalide.");
    const left = placesLeft(slot, fresh.data.reservations);
    if (checked.value.partySize > left) {
      void day.refresh();
      return fail(
        left === 0
          ? "Ce créneau est complet. Choisissez-en un autre."
          : `Il ne reste que ${places(left)} sur ce créneau.`,
      );
    }

    const result = await api<{ reservation: Reservation }>(
      "/api/reservations",
      { method: "POST", body },
    );
    if (!result.ok) return fail(result.error);
    onCreated(
      result.data.reservation,
      `Réservation enregistrée : ${checked.value.name}, ${formatDay(date).toLowerCase()} à ${formatTime(time)}.`,
    );
  }

  return (
    <form
      method="post"
      noValidate
      onSubmit={submit}
      aria-labelledby="new-reservation-title"
      className="bg-foreground/5 -mx-5 mt-6 space-y-6 px-5 py-6 sm:mx-0 sm:px-6"
    >
      <h2 id="new-reservation-title" className="text-2xl font-extrabold">
        Réservation par téléphone
      </h2>

      <div className="grid grid-cols-[1fr_7rem] gap-4 sm:max-w-md">
        <label className="block min-w-0 font-medium">
          Date
          <input
            ref={focusOnMount}
            type="date"
            min={today}
            max={addDays(today, BOOKING_WINDOW_DAYS)}
            value={date}
            onChange={(event) => {
              if (!isDate(event.target.value)) return;
              setDate(event.target.value);
              setTime("");
              setError(null);
            }}
            className={`mt-2 ${FIELD}`}
          />
        </label>
        <label className="block font-medium">
          Couverts
          <input
            type="number"
            inputMode="numeric"
            min={1}
            value={partySize}
            onChange={(event) => setPartySize(event.target.value)}
            className={`mt-2 ${FIELD}`}
          />
        </label>
      </div>

      <fieldset>
        <legend className="font-medium">Créneau</legend>
        {dateError ? (
          <p className="mt-2">{dateError}</p>
        ) : !reservations ? (
          <p className="text-muted-foreground mt-2">
            {day.error ?? "Chargement des créneaux…"}
          </p>
        ) : (
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {choices.map((slot) => {
              const left = placesLeft(slot, reservations);
              const full = left < size;
              return (
                <label
                  key={slot.id}
                  className="bg-background has-checked:bg-primary has-checked:text-primary-foreground has-disabled:text-muted-foreground has-focus-visible:outline-ring flex min-h-14 cursor-pointer flex-col items-center justify-center py-1 has-disabled:cursor-not-allowed has-disabled:bg-transparent has-focus-visible:outline-3 has-focus-visible:outline-offset-3"
                >
                  <input
                    type="radio"
                    name="time"
                    value={slot.time}
                    checked={time === slot.time && !full}
                    disabled={full}
                    onChange={() => {
                      setTime(slot.time);
                      setError(null);
                    }}
                    className="sr-only"
                  />
                  <span className="text-lg font-extrabold tabular-nums">
                    {formatTime(slot.time)}
                  </span>
                  <span
                    className={`text-sm tabular-nums ${left === 0 ? "font-extrabold" : ""}`}
                  >
                    {left === 0 ? "Complet" : places(left)}
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </fieldset>

      <div className="grid items-start gap-4 sm:grid-cols-2">
        <label className="block font-medium">
          Nom
          <input
            name="name"
            maxLength={NAME_MAX}
            autoComplete="off"
            className={`mt-2 ${FIELD}`}
          />
        </label>
        <label className="block font-medium">
          Téléphone
          <input
            name="phone"
            type="tel"
            maxLength={30}
            autoComplete="off"
            className={`mt-2 ${FIELD}`}
          />
        </label>
        <div>
          <label className="block font-medium">
            E-mail (facultatif)
            <input
              name="email"
              type="email"
              autoComplete="off"
              aria-describedby="email-hint"
              className={`mt-2 ${FIELD}`}
            />
          </label>
          <p id="email-hint" className="text-muted-foreground mt-1 text-sm">
            Aucun e-mail de confirmation n’est envoyé pour l’instant.
          </p>
        </div>
        <label className="block font-medium">
          Note (facultative)
          <textarea
            name="note"
            rows={2}
            maxLength={NOTE_MAX}
            className={`mt-2 py-2 ${FIELD}`}
          />
        </label>
      </div>

      <ErrorMessage message={error} />
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={pending} className={BUTTON_PRIMARY}>
          {pending ? "Enregistrement…" : "Enregistrer la réservation"}
        </button>
        <button type="button" onClick={onCancel} className={BUTTON_SECONDARY}>
          Abandonner
        </button>
      </div>
    </form>
  );
}
