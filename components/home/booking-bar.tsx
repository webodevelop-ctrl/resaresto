import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  DINNER_TIMES,
  formatDay,
  formatTime,
  LUNCH_TIMES,
  PUBLIC_PARTY_MAX,
} from "@/lib/booking";

function BookingField({
  name,
  label,
  defaultValue,
  className,
  children,
}: {
  name: string;
  label: string;
  defaultValue: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <div className="relative">
        <label
          htmlFor={`booking-${name}`}
          className="pointer-events-none absolute top-2.5 left-4 text-sm text-muted-foreground lg:top-4 lg:left-6"
        >
          {label}
        </label>
        <select
          id={`booking-${name}`}
          name={name}
          defaultValue={defaultValue}
          className="h-16 w-full cursor-pointer appearance-none truncate bg-transparent pt-6 pr-10 pl-4 text-lg font-semibold transition-colors hover:bg-muted focus:outline-3 focus:-outline-offset-3 focus:outline-primary lg:h-22 lg:pt-7 lg:pl-6 lg:text-xl"
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute right-4 bottom-4.5 size-5 lg:bottom-6"
        />
      </div>
    </div>
  );
}

/** Sends the choice to /reserver, where the customer completes the booking. */
export function BookingBar({
  days,
  suggestion,
}: {
  days: string[];
  suggestion: { date: string; time: string };
}) {
  return (
    <form
      id="reserver"
      data-booking
      action="/reserver"
      aria-label="Réserver une table"
      className="grid grid-cols-2 bg-background text-foreground lg:grid-cols-[1.4fr_1fr_1fr_auto]"
    >
      <BookingField
        name="date"
        label="Jour"
        defaultValue={suggestion.date}
        className="col-span-2 lg:col-span-1"
      >
        {days.map((day) => (
          <option key={day} value={day}>
            {formatDay(day)}
          </option>
        ))}
      </BookingField>
      <BookingField name="partySize" label="Personnes" defaultValue="2">
        {Array.from({ length: PUBLIC_PARTY_MAX }, (_, index) => (
          <option key={index} value={index + 1}>
            {index === 0 ? "1 personne" : `${index + 1} personnes`}
          </option>
        ))}
      </BookingField>
      <BookingField name="time" label="Heure" defaultValue={suggestion.time}>
        <optgroup label="Midi">
          {LUNCH_TIMES.map((time) => (
            <option key={time} value={time}>
              {formatTime(time)}
            </option>
          ))}
        </optgroup>
        <optgroup label="Soir">
          {DINNER_TIMES.map((time) => (
            <option key={time} value={time}>
              {formatTime(time)}
            </option>
          ))}
        </optgroup>
      </BookingField>
      <Button
        type="submit"
        className="col-span-2 h-15 rounded-none border-0 px-8 text-lg font-semibold hover:bg-[color-mix(in_oklch,var(--primary),black_15%)] focus-visible:ring-white focus-visible:ring-inset lg:col-span-1 lg:h-full"
      >
        Réserver une table
      </Button>
    </form>
  );
}
