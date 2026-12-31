"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { formatDay } from "@/lib/booking";
import { isDay } from "@/lib/dates";
import { findOpenDay } from "@/lib/service";

export function DayPicker({
  date,
  isToday,
  onChange,
}: {
  date: string;
  isToday: boolean;
  /** Null for today. */
  onChange: (date: string | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const previous = findOpenDay(date, -1);
  const next = findOpenDay(date, 1);

  return (
    <div className="-ml-2.5 flex items-center text-lg">
      <Button
        variant="ghost"
        aria-label={`Jour précédent, ${formatDay(previous)}`}
        onClick={() => onChange(previous)}
        className="size-11"
      >
        <ChevronLeft aria-hidden="true" className="size-6" />
      </Button>
      <div className="relative">
        <Button
          variant="ghost"
          aria-label={`${formatDay(date)}, choisir une autre date`}
          onClick={() => inputRef.current?.showPicker()}
          className="h-11 px-2 text-lg"
        >
          {formatDay(date)}
        </Button>
        {/* Only there to open the calendar of the browser. */}
        <input
          ref={inputRef}
          type="date"
          tabIndex={-1}
          aria-hidden="true"
          value={date}
          onChange={({ target }) => {
            if (isDay(target.value)) onChange(target.value);
          }}
          className="pointer-events-none absolute inset-0 -z-10 opacity-0"
        />
      </div>
      <Button
        variant="ghost"
        aria-label={`Jour suivant, ${formatDay(next)}`}
        onClick={() => onChange(next)}
        className="size-11"
      >
        <ChevronRight aria-hidden="true" className="size-6" />
      </Button>
      {!isToday && (
        <Button
          variant="outline"
          onClick={() => onChange(null)}
          className="ml-1 h-11 px-3 text-base sm:ml-2 sm:px-4"
        >
          Aujourd&apos;hui
        </Button>
      )}
    </div>
  );
}
