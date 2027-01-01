"use client";

import { ChevronDown } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { Button } from "@/components/ui/button";
import { callApi, type ApiFailure, type ApiResult } from "@/lib/api-client";
import {
  DINNER_TIMES,
  formatDay,
  formatPartySize,
  formatTime,
  LUNCH_TIMES,
  PUBLIC_PARTY_MAX,
  RESTAURANT_PHONE_HREF,
  type BookingChoice,
} from "@/lib/booking";
import type { Lang } from "@/lib/i18n";
import { RESERVER_TEXTS } from "@/lib/texts/reserver";
import { cn } from "@/lib/utils";
import type { ConfirmedBooking } from "./confirmation";

type Seats = { time: string; remaining: number };

/** The answer of the API for one day. */
type Availability = { date: string; result: ApiResult<Seats[]> };

const CONTROL_CLASSES =
  "block w-full border border-foreground bg-background px-4 pt-6 text-lg font-semibold transition-colors hover:bg-muted focus:outline-3 focus:-outline-offset-3 focus:outline-primary aria-invalid:border-destructive";

async function loadAvailability(
  date: string,
  lang: Lang,
): Promise<Availability> {
  return {
    date,
    result: await callApi<Seats[]>(`/api/availability?date=${date}`, { lang }),
  };
}

type ControlProps = {
  id: string;
  name: string;
  className: string;
  "aria-invalid": boolean;
  "aria-describedby": string | undefined;
};

/** The shape of the booking bar's fields: the label above the value. */
function BookingField({
  name,
  label,
  error,
  className,
  children,
}: {
  name: string;
  label: string;
  error?: string;
  className?: string;
  children: (control: ControlProps) => ReactNode;
}) {
  const id = `booking-${name}`;
  return (
    <div data-invalid={error ? true : undefined} className={className}>
      <div className="relative">
        <label
          htmlFor={id}
          className="pointer-events-none absolute top-2.5 left-4 text-sm text-muted-foreground"
        >
          {label}
        </label>
        {children({
          id,
          name,
          className: cn(CONTROL_CLASSES, "h-16"),
          "aria-invalid": error !== undefined,
          "aria-describedby": error ? `${id}-error` : undefined,
        })}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-2 text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

function SelectChevron() {
  return (
    <ChevronDown
      aria-hidden
      className="pointer-events-none absolute right-4 bottom-4.5 size-5"
    />
  );
}

/** Once the errors are on screen. */
function focusFirstError(form: HTMLFormElement) {
  requestAnimationFrame(() => {
    const field =
      form.querySelector<HTMLElement>(
        "[data-invalid] :is(input, select, textarea):enabled",
      ) ??
      // No time left that day: the customer needs another day.
      (form.querySelector("[data-invalid]") &&
        form.querySelector<HTMLElement>("select"));
    field?.focus();
  });
}

export function BookingForm({
  lang,
  days,
  initialChoice,
  onBooked,
}: {
  lang: Lang;
  days: string[];
  initialChoice: BookingChoice;
  onBooked: (booking: ConfirmedBooking) => void;
}) {
  const texts = RESERVER_TEXTS[lang];
  const formRef = useRef<HTMLFormElement>(null);
  const [date, setDate] = useState(initialChoice.date);
  const [partySize, setPartySize] = useState(initialChoice.partySize);
  const [time, setTime] = useState(initialChoice.time);
  const [loaded, setLoaded] = useState<Availability | null>(null);
  const [failure, setFailure] = useState<ApiFailure | null>(null);
  const [pending, setPending] = useState(false);

  // Seats loaded for another day say nothing about this one.
  const availability = loaded?.date === date ? loaded.result : null;
  const seats = new Map(
    availability?.ok
      ? availability.data.map((slot) => [slot.time, slot.remaining])
      : [],
  );
  const hasSeats = (item: string) => (seats.get(item) ?? 0) >= partySize;
  // A time without enough seats is no longer chosen, but it is remembered: it
  // comes back with a smaller party or another day.
  const chosenTime = availability?.ok && !hasSeats(time) ? "" : time;

  useEffect(() => {
    let isCurrent = true;
    void loadAvailability(date, lang).then((latest) => {
      if (isCurrent) setLoaded(latest);
    });
    return () => {
      isCurrent = false;
    };
  }, [date, lang]);

  /** A new choice makes the message about the previous one obsolete. */
  function clearErrors(...names: string[]) {
    setFailure((current) => {
      if (!current) return null;
      const fields = Object.fromEntries(
        Object.entries(current.fields).filter(
          ([name]) => !names.includes(name),
        ),
      );
      return Object.keys(fields).length > 0 ? { ...current, fields } : null;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setPending(true);
    setFailure(null);
    const result = await callApi<ConfirmedBooking>("/api/reservations", {
      method: "POST",
      lang,
      body: {
        date,
        time: chosenTime,
        partySize,
        name: data.get("name"),
        email: data.get("email"),
        phone: data.get("phone"),
        note: data.get("note"),
      },
    });
    if (result.ok) {
      onBooked(result.data);
      return;
    }
    // The slot may have just filled up: show the seats that are left.
    if (result.fields.time && chosenTime) {
      setLoaded(await loadAvailability(date, lang));
    }
    setPending(false);
    setFailure(result);
    focusFirstError(form);
  }

  async function retry() {
    setLoaded(null);
    // The button disappears: the focus stays in the form.
    formRef.current?.querySelector<HTMLElement>("select")?.focus();
    setLoaded(await loadAvailability(date, lang));
  }

  /** What to do when the chosen time cannot be booked. */
  function getTimeHint(): string | null {
    if (!availability?.ok || chosenTime) return null;
    const party = formatPartySize(partySize, lang);
    if (![...seats.keys()].some(hasSeats)) {
      return texts.fullDay(party);
    }
    return texts.fullTime(formatTime(time, lang), party);
  }

  function renderTimes(title: string, times: string[]) {
    return (
      <div role="group" aria-label={title} className="mt-4">
        <p aria-hidden className="font-semibold">
          {title}
        </p>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {times.map((item) => {
            const count = seats.get(item);
            const [clock, period] = formatTime(item, lang).split(" ");
            return (
              <label
                key={item}
                className={cn(
                  "relative flex h-16 flex-col items-center justify-center border border-foreground transition-colors has-checked:bg-foreground has-checked:text-background has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary",
                  hasSeats(item)
                    ? "cursor-pointer not-has-checked:hover:bg-muted"
                    : "opacity-50",
                )}
              >
                <input
                  type="radio"
                  name="time"
                  value={item}
                  checked={chosenTime === item}
                  disabled={!hasSeats(item)}
                  onChange={() => {
                    setTime(item);
                    clearErrors("time");
                  }}
                  className="sr-only"
                />
                <span className="text-lg font-semibold">
                  {clock}
                  {/* "12:30 pm" is too wide for four blocks in a row. */}
                  {period && <span className="max-lg:sr-only"> {period}</span>}
                </span>
                <span className="text-sm">
                  {count === undefined ? "\u00a0" : texts.formatSeats(count)}
                </span>
              </label>
            );
          })}
        </div>
      </div>
    );
  }

  const errors = failure?.fields ?? {};
  const timeHint = getTimeHint();

  return (
    <form
      ref={formRef}
      data-booking
      method="post"
      noValidate
      onSubmit={handleSubmit}
      aria-label={texts.book}
      className="mt-10"
    >
      <div className="grid grid-cols-2 gap-4">
        <BookingField
          name="date"
          label={texts.day}
          error={errors.date}
          className="col-span-2 lg:col-span-1"
        >
          {({ className, ...control }) => (
            <>
              <select
                {...control}
                value={date}
                onChange={(event) => {
                  setDate(event.target.value);
                  clearErrors("date", "time");
                }}
                className={cn(
                  className,
                  "cursor-pointer appearance-none truncate pr-10",
                )}
              >
                {days.map((day) => (
                  <option key={day} value={day}>
                    {formatDay(day, lang)}
                  </option>
                ))}
              </select>
              <SelectChevron />
            </>
          )}
        </BookingField>
        <BookingField
          name="partySize"
          label={texts.partySize}
          error={errors.partySize}
          className="col-span-2 lg:col-span-1"
        >
          {({ className, ...control }) => (
            <>
              <select
                {...control}
                value={partySize}
                onChange={(event) => {
                  setPartySize(Number(event.target.value));
                  clearErrors("partySize", "time");
                }}
                className={cn(
                  className,
                  "cursor-pointer appearance-none truncate pr-10",
                )}
              >
                {Array.from({ length: PUBLIC_PARTY_MAX }, (_, index) => (
                  <option key={index} value={index + 1}>
                    {formatPartySize(index + 1, lang)}
                  </option>
                ))}
              </select>
              <SelectChevron />
            </>
          )}
        </BookingField>
      </div>
      <p className="mt-2 flex min-h-11 flex-wrap items-center gap-x-1.5">
        {texts.largeParty}
        <a
          href={RESTAURANT_PHONE_HREF}
          className="inline-flex min-h-11 items-center underline underline-offset-4 focus-mark hover:no-underline"
        >
          {texts.call}
        </a>
      </p>

      <fieldset
        data-invalid={errors.time ? true : undefined}
        aria-describedby="booking-time-message"
        aria-busy={availability === null}
        className="mt-8 min-w-0"
      >
        <legend className="text-2xl font-semibold tracking-tight">
          {texts.time}
        </legend>
        {renderTimes(texts.lunch, LUNCH_TIMES)}
        {renderTimes(texts.dinner, DINNER_TIMES)}
        <div id="booking-time-message" aria-live="polite">
          {errors.time ? (
            <p className="mt-3 text-destructive">{errors.time}</p>
          ) : (
            timeHint && <p className="mt-3">{timeHint}</p>
          )}
          {availability?.ok === false && (
            <p className="mt-3 text-destructive">
              {texts.seatsFailed} {availability.error}
            </p>
          )}
        </div>
        {availability?.ok === false && (
          <button
            type="button"
            onClick={retry}
            className="min-h-11 font-semibold underline underline-offset-4 focus-mark hover:no-underline"
          >
            {texts.retry}
          </button>
        )}
      </fieldset>

      <div
        role="group"
        aria-labelledby="booking-contact"
        className="mt-12 space-y-4"
      >
        <h2
          id="booking-contact"
          className="text-2xl font-semibold tracking-tight"
        >
          {texts.contact}
        </h2>
        <BookingField name="name" label={texts.name} error={errors.name}>
          {(control) => <input {...control} required autoComplete="name" />}
        </BookingField>
        <BookingField name="email" label={texts.email} error={errors.email}>
          {(control) => (
            <input {...control} type="email" required autoComplete="email" />
          )}
        </BookingField>
        <BookingField name="phone" label={texts.phone} error={errors.phone}>
          {(control) => (
            <input {...control} type="tel" required autoComplete="tel" />
          )}
        </BookingField>
        <BookingField name="note" label={texts.note} error={errors.note}>
          {({ className, ...control }) => (
            <textarea
              {...control}
              rows={3}
              className={cn(className, "h-auto resize-y pt-8 pb-3")}
            />
          )}
        </BookingField>
      </div>

      <div role="alert">
        {failure && Object.keys(errors).length === 0 && (
          <p className="mt-6 text-destructive">{failure.error}</p>
        )}
      </div>
      <Button
        type="submit"
        disabled={pending}
        className="mt-8 h-18 w-full rounded-none border-0 px-8 text-lg font-semibold hover:bg-[color-mix(in_oklch,var(--primary),black_15%)] focus-visible:ring-white focus-visible:ring-inset"
      >
        {pending ? texts.pending : texts.book}
      </Button>
    </form>
  );
}
