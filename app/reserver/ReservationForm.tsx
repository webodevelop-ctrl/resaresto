"use client";

import Link from "next/link";
import { type FormEvent, useRef, useState } from "react";
import ErrorMessage from "@/components/ErrorMessage";
import {
  BUTTON_PRIMARY,
  BUTTON_SECONDARY,
  CHOICE,
  CLIENT_TITLE,
  FIELD,
} from "@/components/styles";
import { api } from "@/lib/dashboard/api";
import { formatDay, formatTime, SERVICES } from "@/lib/dashboard/day";
import {
  addDays,
  BOOKING_WINDOW_DAYS,
  bookingDateError,
  firstBookable,
  isDate,
} from "@/lib/reservations/dates";
import type { Reservation } from "@/lib/reservations/repository";
import {
  NAME_MAX,
  NOTE_MAX,
  ONLINE_PARTY_MAX,
  validateReservation,
} from "@/lib/reservations/validation";
import { restaurant } from "@/lib/restaurant";
import Confirmation from "./Confirmation";
import { useAvailability } from "./useAvailability";

const PARTY_SIZES = Array.from({ length: ONLINE_PARTY_MAX }, (_, i) => i + 1);

// The POST may have reached the server: sending again could book twice.
const NO_ANSWER = `Nous n’avons pas reçu de réponse. Votre réservation est peut-être enregistrée : appelez le ${restaurant.phone} avant de réessayer.`;

type Booked = { reservation: Reservation; emailSent: boolean };

type Failure = { message: string; field?: string };

const callLink = (
  <a
    href={restaurant.phoneHref}
    className="whitespace-nowrap underline underline-offset-4"
  >
    {restaurant.phone}
  </a>
);

export default function ReservationForm({ today }: { today: string }) {
  const [partySize, setPartySize] = useState(2);
  // What the date field holds, which may not be a bookable day.
  const [date, setDate] = useState(() => firstBookable(today, today));
  const [time, setTime] = useState("");
  const [failure, setFailure] = useState<Failure | null>(null);
  const [pending, setPending] = useState(false);
  const [booked, setBooked] = useState<Booked | null>(null);
  const slotsRef = useRef<HTMLFieldSetElement>(null);

  const dateError = isDate(date)
    ? bookingDateError(date, today)
    : "Choisissez une date.";
  const availability = useAvailability(dateError ? null : date, partySize);
  const slots = availability.slots;
  const selected = slots?.find((slot) => slot.time === time && slot.available);

  if (booked) return <Confirmation {...booked} />;

  function fail(form: HTMLFormElement, next: Failure) {
    setFailure(next);
    setPending(false);
    if (next.field === "time") return slotsRef.current?.focus();
    const input = next.field && form.elements.namedItem(next.field);
    if (input instanceof HTMLElement) input.focus();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const body = {
      date,
      time: selected?.time ?? "",
      partySize,
      name: fields.get("name"),
      email: fields.get("email"),
      phone: fields.get("phone"),
      note: fields.get("note"),
    };
    if (dateError) {
      return fail(form, { message: dateError, field: "date" });
    }
    if (!selected) {
      return fail(form, { message: "Choisissez un créneau.", field: "time" });
    }
    // The server's own rules, to answer before sending.
    const checked = validateReservation(body, "online", today);
    if (!checked.ok) {
      return fail(form, { message: checked.error, field: checked.field });
    }

    setPending(true);
    setFailure(null);
    const result = await api<Booked>("/api/reservations", {
      method: "POST",
      body,
    });
    if (result.ok) return setBooked(result.data);
    if (result.status === 409) {
      // The slot filled up: everything typed stays, only the slot is redone.
      setTime("");
      availability.reload();
      return fail(form, { message: result.error, field: "time" });
    }
    fail(form, { message: result.status ? result.error : NO_ANSWER });
  }

  const changed = () => setFailure(null);
  const slotFailure = failure?.field === "time" ? failure.message : null;
  const invalid = (field: string) => failure?.field === field || undefined;
  // Ties the field at fault to the message above the button.
  const describedBy = (field: string) =>
    invalid(field) ? "form-error" : undefined;

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
      <div className="lg:col-span-5">
        <h1 className={CLIENT_TITLE}>Réserver une table</h1>
        <p className="text-muted-foreground mt-6 max-w-[30ch] text-xl leading-relaxed">
          C’est confirmé aussitôt, sans créer de compte.
        </p>
      </div>

      <form
        method="post"
        noValidate
        onSubmit={submit}
        onChange={changed}
        className="max-w-xl space-y-10 lg:col-span-6 lg:col-start-7"
      >
        <fieldset>
          <legend className="text-2xl font-extrabold">Personnes</legend>
          <div className="mt-4 grid grid-cols-4 gap-2">
            {PARTY_SIZES.map((size) => (
              <label key={size} className={CHOICE}>
                <input
                  type="radio"
                  name="partySize"
                  value={size}
                  checked={partySize === size}
                  onChange={() => setPartySize(size)}
                  className="sr-only"
                />
                <span className="text-lg font-extrabold tabular-nums">
                  {size}
                </span>
              </label>
            ))}
          </div>
          <p className="mt-3">
            Plus de {ONLINE_PARTY_MAX} personnes ? Appelez le {callLink}.
          </p>
        </fieldset>

        <div>
          <label className="block text-2xl font-extrabold">
            Date
            <input
              type="date"
              name="date"
              min={today}
              max={addDays(today, BOOKING_WINDOW_DAYS)}
              value={date}
              onChange={(event) => {
                setDate(event.target.value);
                setTime("");
              }}
              aria-invalid={dateError ? true : undefined}
              aria-describedby={
                invalid("date") ? "date-hint form-error" : "date-hint"
              }
              className={`mt-4 ${FIELD}`}
            />
          </label>
          <p id="date-hint" className="text-muted-foreground mt-2">
            {restaurant.openDays}, jusqu’à {BOOKING_WINDOW_DAYS} jours à
            l’avance.
          </p>
        </div>

        <fieldset ref={slotsRef} tabIndex={-1}>
          <legend className="text-2xl font-extrabold">Créneau</legend>
          <div className={slotFailure ? "mt-3" : undefined}>
            <ErrorMessage message={slotFailure} />
          </div>
          <div aria-live="polite">
            {isDate(date) && !dateError && (
              <p className="text-muted-foreground mt-2">{formatDay(date)}</p>
            )}
            {dateError ? (
              <p className="mt-2 font-medium">{dateError}</p>
            ) : slots ? (
              slots.every((slot) => !slot.available) && (
                <p className="mt-2 font-medium">
                  Plus de place ce jour-là. Choisissez une autre date ou appelez
                  le {callLink}.
                </p>
              )
            ) : availability.error ? (
              <div className="mt-2">
                <p className="font-medium">{availability.error}</p>
                <button
                  type="button"
                  onClick={availability.reload}
                  className={`mt-3 ${BUTTON_SECONDARY}`}
                >
                  Réessayer
                </button>
              </div>
            ) : (
              <>
                <p className="sr-only">Chargement des créneaux…</p>
                <div aria-hidden="true" className="bg-muted mt-4 h-36" />
              </>
            )}
          </div>

          {slots &&
            SERVICES.map((service) => (
              <div
                key={service.id}
                role="group"
                aria-label={service.name}
                className="mt-4"
              >
                <p aria-hidden="true" className="font-medium">
                  {service.name}
                </p>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {slots
                    .filter((slot) => service.includes(slot.time))
                    .map((slot) => (
                      <label key={slot.time} className={CHOICE}>
                        <input
                          type="radio"
                          name="time"
                          value={slot.time}
                          checked={selected?.time === slot.time}
                          disabled={!slot.available}
                          onChange={() => setTime(slot.time)}
                          className="sr-only"
                        />
                        <span className="text-lg font-extrabold tabular-nums">
                          {formatTime(slot.time)}
                        </span>
                        {!slot.available && (
                          <span className="text-sm font-extrabold">
                            Complet
                          </span>
                        )}
                      </label>
                    ))}
                </div>
              </div>
            ))}
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="mb-4 text-2xl font-extrabold">
            Vos coordonnées
          </legend>
          <label className="block font-medium">
            Nom
            <input
              name="name"
              autoComplete="name"
              maxLength={NAME_MAX}
              required
              aria-invalid={invalid("name")}
              aria-describedby={describedBy("name")}
              className={`mt-2 ${FIELD}`}
            />
          </label>
          <label className="block font-medium">
            E-mail
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              aria-invalid={invalid("email")}
              aria-describedby={describedBy("email")}
              className={`mt-2 ${FIELD}`}
            />
          </label>
          <label className="block font-medium">
            Téléphone
            <input
              name="phone"
              type="tel"
              autoComplete="tel"
              maxLength={30}
              required
              aria-invalid={invalid("phone")}
              aria-describedby={describedBy("phone")}
              className={`mt-2 ${FIELD}`}
            />
          </label>
          <label className="block font-medium">
            Note (facultative)
            <textarea
              name="note"
              rows={3}
              maxLength={NOTE_MAX}
              aria-invalid={invalid("note")}
              aria-describedby={describedBy("note")}
              className={`mt-2 py-2 ${FIELD}`}
            />
          </label>
        </fieldset>

        <div className="space-y-4">
          <p className="text-muted-foreground">
            Vos coordonnées et votre note servent à gérer votre réservation. Le
            personnel du restaurant peut les consulter.
          </p>
          <div id="form-error">
            <ErrorMessage
              message={failure && !slotFailure ? failure.message : null}
            />
          </div>
          <button
            type="submit"
            // Not `disabled`, which would drop the keyboard focus.
            aria-disabled={pending}
            className={`min-h-14 w-full text-lg aria-disabled:opacity-50 sm:w-auto ${BUTTON_PRIMARY}`}
          >
            {pending ? "Réservation en cours…" : "Confirmer la réservation"}
          </button>
          <p>
            <Link
              href="/"
              className="inline-flex min-h-11 items-center font-medium underline underline-offset-4"
            >
              Retour à l’accueil
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
}
