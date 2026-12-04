"use client";

import { ChevronLeft, ChevronRight, Plus, WifiOff, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import ErrorMessage from "@/components/ErrorMessage";
import SlotCard from "@/components/SlotCard";
import {
  BUTTON_ICON,
  BUTTON_PRIMARY,
  BUTTON_SECONDARY,
  FIELD,
  LINK,
} from "@/components/styles";
import { api } from "@/lib/dashboard/api";
import {
  bookedCovers,
  formatDay,
  reservationsAt,
  SERVICES,
  slotsOfDate,
} from "@/lib/dashboard/day";
import { usePolled } from "@/lib/dashboard/usePolled";
import { addDays, isDate, todayInParis } from "@/lib/reservations/dates";
import type { Reservation } from "@/lib/reservations/repository";
import type { Status } from "@/lib/reservations/status";
import type { Slot } from "@/lib/slots/repository";
import NewReservationForm from "./NewReservationForm";

/** Today in Paris, moving to the next day after midnight. */
function useToday() {
  const [today, setToday] = useState(() => todayInParis());
  useEffect(() => {
    const timer = setInterval(() => setToday(todayInParis()), 5000);
    return () => clearInterval(timer);
  }, []);
  return today;
}

const announcement = ({ name }: Reservation, status: Status) =>
  ({
    arrived: `${name} : arrivée notée.`,
    no_show: `${name} : absence notée.`,
    cancelled: `La réservation de ${name} est annulée.`,
    confirmed: `La réservation de ${name} est de nouveau confirmée.`,
  })[status];

export default function ServiceDay() {
  const today = useToday();
  // Null follows today, including past midnight.
  const [picked, setPicked] = useState<string | null>(null);
  const date = picked ?? today;
  const pick = (next: string) => {
    setPicked(next === today ? null : next);
    // A result belongs to the day it happened on.
    setMessage("");
    setError(null);
    setConfirmingId(null);
  };

  const day = usePolled<{ reservations: Reservation[] }>(
    `/api/reservations?date=${date}`,
  );
  const week = usePolled<{ slots: Slot[] }>("/api/slots");

  const [creating, setCreating] = useState(false);
  const [confirmingId, setConfirmingId] = useState<number | null>(null);
  const [pendingId, setPendingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const focusId = useRef<number | null>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  // The buttons just used are gone: keep the focus on their reservation.
  useEffect(() => {
    if (focusId.current === null || pendingId !== null) return;
    document.getElementById(`reservation-${focusId.current}`)?.focus();
    focusId.current = null;
  });

  async function save(reservation: Reservation, status: Status) {
    setPendingId(reservation.id);
    setError(null);
    setMessage("");
    const result = await api(`/api/reservations/${reservation.id}`, {
      method: "PATCH",
      body: { status },
    });
    await day.refresh();
    focusId.current = reservation.id;
    setPendingId(null);
    setConfirmingId(null);
    if (result.ok) setMessage(announcement(reservation, status));
    else setError(`${reservation.name} : ${result.error}`);
  }

  function changeStatus(reservation: Reservation, status: Status) {
    if (status === "cancelled") setConfirmingId(reservation.id);
    else void save(reservation, status);
  }

  function keep(reservation: Reservation) {
    focusId.current = reservation.id;
    setConfirmingId(null);
  }

  function closeForm() {
    setCreating(false);
    toggle.current?.focus();
  }

  const reservations = day.data?.reservations;
  const slots = week.data && slotsOfDate(week.data.slots, date);
  const lost = day.error ?? week.error;
  const ready = reservations && slots;

  return (
    <>
      {lost && (
        <div
          role="alert"
          className="bg-foreground text-background sticky top-0 z-40 -mx-5 mb-4 flex items-start gap-3 px-5 py-3 sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12"
        >
          <WifiOff aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <p>
            <strong className="font-extrabold">Connexion perdue.</strong>{" "}
            {ready && "La liste affichée n’est peut-être plus à jour. "}
            Nouvel essai en cours.
          </p>
        </div>
      )}

      {/* Phones read title, date, then the button next to the form it opens. */}
      <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
        <h1 className="text-3xl font-black tracking-[-0.035em] md:text-5xl">
          {/* The number never leaves its month. */}
          {formatDay(date).replace(/(\d+) /, "$1 ")}
        </h1>
        <div className="flex flex-wrap items-center gap-2 md:col-span-2 md:row-start-2">
          <button
            type="button"
            aria-label="Jour précédent"
            onClick={() => pick(addDays(date, -1))}
            className={BUTTON_ICON}
          >
            <ChevronLeft aria-hidden="true" className="size-5" />
          </button>
          <div className="min-w-0 flex-1 sm:w-48 sm:flex-none">
            <input
              type="date"
              aria-label="Date affichée"
              value={date}
              onChange={(event) => {
                if (isDate(event.target.value)) pick(event.target.value);
              }}
              className={FIELD}
            />
          </div>
          <button
            type="button"
            aria-label="Jour suivant"
            onClick={() => pick(addDays(date, 1))}
            className={BUTTON_ICON}
          >
            <ChevronRight aria-hidden="true" className="size-5" />
          </button>
          {date === today ? (
            // Its own line on phones: the date needs the width at 360px.
            <p className="text-muted-foreground w-full sm:ml-2 sm:w-auto">
              Aujourd’hui
            </p>
          ) : (
            <button
              type="button"
              onClick={() => pick(today)}
              className={`${LINK} sm:ml-2`}
            >
              Revenir à aujourd’hui
            </button>
          )}
        </div>
        <button
          ref={toggle}
          type="button"
          aria-expanded={creating}
          aria-controls="new-reservation"
          onClick={() => setCreating(!creating)}
          className={`md:col-start-2 md:row-start-1 ${creating ? BUTTON_SECONDARY : BUTTON_PRIMARY}`}
        >
          {creating ? (
            <X aria-hidden="true" className="size-5" />
          ) : (
            <Plus aria-hidden="true" className="size-5" />
          )}
          {creating ? "Fermer la saisie" : "Nouvelle réservation"}
        </button>
      </div>

      <div id="new-reservation">
        {creating && (
          <NewReservationForm
            today={today}
            shownDate={date}
            slots={week.data?.slots ?? []}
            onCancel={closeForm}
            onCreated={(reservation, summary) => {
              pick(reservation.date);
              setError(null);
              setMessage(summary);
              closeForm();
              void day.refresh();
            }}
          />
        )}
      </div>

      {!ready ? (
        !lost && (
          <div role="status" className="mt-10 space-y-4">
            <p className="sr-only">Chargement du service…</p>
            {[0, 1, 2].map((row) => (
              <div key={row} className="bg-foreground/10 h-16" />
            ))}
          </div>
        )
      ) : slots.length === 0 ? (
        <p className="mt-10 text-xl">
          Le restaurant est fermé le dimanche et le lundi.
        </p>
      ) : (
        <>
          <ul className="mt-2 flex flex-wrap gap-x-8">
            {SERVICES.map((service) => (
              <li key={service.id}>
                <a href={`#${service.id}`} className={`${LINK} tabular-nums`}>
                  {/* One string: the flex gap would split separate texts. */}
                  {`${service.name} : ${bookedCovers(
                    reservations.filter((r) => service.includes(r.time)),
                  )} couverts`}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-6 grid gap-16 lg:grid-cols-2">
            {SERVICES.map((service) => (
              <section
                key={service.id}
                id={service.id}
                aria-labelledby={`${service.id}-title`}
                className="min-w-0"
              >
                <h2
                  id={`${service.id}-title`}
                  className="bg-foreground/10 px-3 py-2 text-xl font-black"
                >
                  {service.name}
                </h2>
                <div className="mt-6 space-y-12">
                  {slots
                    .filter((slot) => service.includes(slot.time))
                    .map((slot) => (
                      <SlotCard
                        key={`${date}-${slot.time}`}
                        time={slot.time}
                        capacity={slot.capacity}
                        reservations={reservationsAt(reservations, slot.time)}
                        today={today}
                        onStatusChange={changeStatus}
                        confirmingId={confirmingId}
                        onConfirmCancel={(r) => void save(r, "cancelled")}
                        onKeep={keep}
                        pendingId={pendingId}
                      />
                    ))}
                </div>
              </section>
            ))}
          </div>
        </>
      )}
      {/* Stays in view wherever the action was, without moving the list. */}
      <div
        data-result-bar={message || error ? true : undefined}
        className={
          message || error
            ? "bg-muted fixed inset-x-0 bottom-0 z-30 flex items-center gap-4 px-5 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:px-8 lg:px-12"
            : "sr-only"
        }
      >
        <div className="min-w-0 flex-1">
          <p role="status" className="font-extrabold">
            {message}
          </p>
          <ErrorMessage message={error} />
        </div>
        {(message || error) && (
          <button
            type="button"
            aria-label="Fermer le message"
            onClick={() => {
              setMessage("");
              setError(null);
            }}
            className={BUTTON_ICON}
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        )}
      </div>
    </>
  );
}
