"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import SlotCard, { getCancelButtonId } from "@/components/SlotCard";
import { Button, buttonVariants } from "@/components/ui/button";
import { callApi } from "@/lib/api-client";
import { formatDay, formatTime } from "@/lib/booking";
import { isOpenDay, today } from "@/lib/dates";
import type { Reservation, ReservationStatus } from "@/lib/reservations";
import {
  countBooked,
  findOpenDay,
  getCurrentService,
  getService,
  type Service,
} from "@/lib/service";
import type { Slot } from "@/lib/slots";
import { cn } from "@/lib/utils";
import { AddReservationDialog } from "./add-reservation-dialog";
import { DayPicker } from "./day-picker";
import { PAGE_ACTION_CLASSES } from "./form-controls";

// Changes must show within 5 seconds: this leaves one for the request.
const REFRESH_INTERVAL_MS = 4000;
const NOTICE_DURATION_MS = 8000;

const SERVICES: { id: Service; label: string }[] = [
  { id: "lunch", label: "Midi" },
  { id: "dinner", label: "Soir" },
];

type ServiceBoardProps = {
  date: string;
  isToday: boolean;
  initialService: Service;
  initialSlots: Slot[];
  initialReservations: Reservation[];
};

/** Its key must be the date: another day starts afresh. */
export function ServiceBoard({
  date,
  isToday,
  initialService,
  initialSlots,
  initialReservations,
}: ServiceBoardProps) {
  const router = useRouter();
  const [isLeaving, startLeaving] = useTransition();
  const [service, setService] = useState(initialService);
  const [slots, setSlots] = useState(initialSlots);
  const [reservations, setReservations] = useState(initialReservations);
  const [openTimes, setOpenTimes] = useState<string[]>([]);
  const [confirmingId, setConfirmingId] = useState<number | null>(null);
  const [pendingIds, setPendingIds] = useState<number[]>([]);
  const [failure, setFailure] = useState<{
    id: number;
    message: string;
  } | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState(false);
  // Grows with each change made here: data requested before is outdated.
  const version = useRef(0);
  const isRefreshing = useRef(false);

  const refresh = useCallback(async () => {
    if (isRefreshing.current) return;
    isRefreshing.current = true;
    const startVersion = version.current;
    const [latestSlots, latestReservations] = await Promise.all([
      callApi<Slot[]>("/api/slots"),
      callApi<Reservation[]>(`/api/reservations?date=${date}`),
    ]);
    isRefreshing.current = false;
    if (startVersion !== version.current) return;
    if (latestSlots.ok && latestReservations.ok) {
      setSlots(latestSlots.data);
      setReservations(latestReservations.data);
    }
    setIsOffline(!latestSlots.ok || !latestReservations.ok);
  }, [date]);

  useEffect(() => {
    if (!notice) return;
    const timeout = setTimeout(() => setNotice(null), NOTICE_DURATION_MS);
    return () => clearTimeout(timeout);
  }, [notice]);

  useEffect(() => {
    let currentService = getCurrentService();

    function tick() {
      if (document.hidden) return;
      // Move on to dinner when it comes, once: a later choice is kept.
      if (isToday && currentService !== getCurrentService()) {
        currentService = getCurrentService();
        setService(currentService);
      }
      // Left open overnight, the page moves on to the new day.
      if (isToday && date !== today()) router.refresh();
      else void refresh();
    }
    tick();
    const interval = setInterval(tick, REFRESH_INTERVAL_MS);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [date, isToday, refresh, router]);

  function goTo(day: string | null) {
    const params = new URLSearchParams({ service });
    if (day && day !== today()) params.set("date", day);
    startLeaving(() => router.push(`/dashboard?${params}`));
  }

  async function handleStatusChange(id: number, status: ReservationStatus) {
    version.current += 1;
    setPendingIds((ids) => [...ids, id]);
    setFailure(null);
    const result = await callApi<Reservation>(`/api/reservations/${id}`, {
      method: "PATCH",
      body: { status },
    });
    version.current += 1;
    setPendingIds((ids) => ids.filter((pendingId) => pendingId !== id));
    setConfirmingId((current) => (current === id ? null : current));
    if (result.ok) {
      setReservations((current) =>
        current.map((item) => (item.id === id ? result.data : item)),
      );
    } else {
      setFailure({ id, message: result.error });
    }
  }

  function handleConfirmingChange(id: number | null) {
    setConfirmingId(id);
    setFailure(null);
    if (id === null && confirmingId !== null) {
      const buttonId = getCancelButtonId(confirmingId);
      requestAnimationFrame(() => document.getElementById(buttonId)?.focus());
    }
  }

  function handleAdded(added: Reservation) {
    setIsAdding(false);
    setNotice(
      `Réservation ajoutée : ${added.name}, ${formatDay(added.date)} à ${formatTime(added.time)}.`,
    );
    window.scrollTo({ top: 0 });
    if (added.date !== date) return;
    version.current += 1;
    setReservations((current) => [...current, added]);
    setService(getService(added.time));
    setOpenTimes((times) => [...new Set([...times, added.time])]);
  }

  function toggleTime(time: string) {
    setOpenTimes((times) =>
      times.includes(time)
        ? times.filter((item) => item !== time)
        : [...times, time],
    );
  }

  const isClosed = !isOpenDay(date) && reservations.length === 0;
  const services = SERVICES.map(({ id, label }) => ({
    id,
    label,
    slots: slots.filter(({ time }) => getService(time) === id),
    booked: countBooked(
      reservations.filter(({ time }) => getService(time) === id),
    ),
  }));

  return (
    <main className="px-4 pt-3 pb-28 md:px-10 md:pt-8 md:pb-16">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <h1 className="text-4xl display md:text-5xl">
            {isToday ? "Service du jour" : "Service"}
          </h1>
          <div className="mt-1.5">
            <DayPicker date={date} isToday={isToday} onChange={goTo} />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href={`/api/reservations/export?date=${date}`}
            download
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-11 px-4 text-base md:h-12",
            )}
          >
            Exporter en CSV
          </a>
          <Button
            onClick={() => {
              setNotice(null);
              setIsAdding(true);
            }}
            className={PAGE_ACTION_CLASSES}
          >
            Ajouter une réservation
          </Button>
        </div>
      </div>

      <div role="status">
        {notice && (
          <p className="fixed inset-x-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-10 rounded-lg bg-foreground px-4 py-3 wrap-anywhere text-background md:right-10 md:bottom-10 md:left-auto md:max-w-md">
            {notice}
          </p>
        )}
        {isOffline && (
          <p className="mt-3 rounded-lg bg-muted px-4 py-3">
            Mise à jour interrompue. Nouvel essai automatique.
          </p>
        )}
      </div>

      <div
        aria-busy={isLeaving}
        className={cn("transition-opacity", isLeaving && "opacity-50")}
      >
        {isClosed ? (
          <div className="mt-10 max-w-md">
            <p className="text-xl">
              Le restaurant est fermé le dimanche et le lundi.
            </p>
            <Button
              variant="outline"
              onClick={() => goTo(findOpenDay(date, 1))}
              className="mt-5 h-11 px-4 text-base"
            >
              Voir le prochain service, {formatDay(findOpenDay(date, 1))}
            </Button>
          </div>
        ) : (
          <>
            <div
              role="group"
              aria-label="Service affiché"
              className="mt-4 grid grid-cols-2 rounded-xl bg-muted p-1 lg:hidden"
            >
              {services.map(({ id, label, booked }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={service === id}
                  onClick={() => setService(id)}
                  className="h-11 cursor-pointer rounded-lg font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring aria-pressed:bg-foreground aria-pressed:text-background"
                >
                  {label} · {booked}
                  <span className="sr-only"> couverts</span>
                </button>
              ))}
            </div>
            <div className="mt-1 lg:mt-10 lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-20">
              {services.map(({ id, label, booked, slots: serviceSlots }) => (
                <section
                  key={id}
                  aria-labelledby={`service-${id}`}
                  className={cn(service !== id && "max-lg:hidden")}
                >
                  <h2
                    id={`service-${id}`}
                    className="flex items-baseline justify-between border-b pb-3 text-2xl font-semibold tracking-tight max-lg:sr-only"
                  >
                    {label}{" "}
                    <span className="text-base font-normal tracking-normal text-muted-foreground">
                      {booked} {booked > 1 ? "couverts" : "couvert"}
                    </span>
                  </h2>
                  {serviceSlots.map(({ id: slotId, time, capacity }) => (
                    <SlotCard
                      key={slotId}
                      time={time}
                      capacity={capacity}
                      reservations={reservations.filter(
                        (reservation) => reservation.time === time,
                      )}
                      isOpen={openTimes.includes(time)}
                      onToggle={() => toggleTime(time)}
                      confirmingId={confirmingId}
                      pendingIds={pendingIds}
                      failure={failure}
                      onStatusChange={handleStatusChange}
                      onConfirmingChange={handleConfirmingChange}
                    />
                  ))}
                </section>
              ))}
            </div>
          </>
        )}
      </div>

      {isAdding && (
        <AddReservationDialog
          defaultDate={date}
          onClose={() => setIsAdding(false)}
          onAdded={handleAdded}
        />
      )}
    </main>
  );
}
