"use client";

import { useState, type FormEvent } from "react";
import { SEARCH_MIN_LENGTH } from "@/app/api/reservations/search/validation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { callApi } from "@/lib/api-client";
import { formatDay, formatTime } from "@/lib/booking";
import type { CustomerSearch as Found } from "@/lib/customer-search";
import type { ReservationStatus } from "@/lib/reservations";
import { INPUT_CLASSES } from "../form-controls";

const STATUS_LABELS: Record<ReservationStatus, string> = {
  booked: "À venir",
  arrived: "Arrivé",
  no_show: "Absent",
  cancelled: "Annulée",
};

type State =
  | { step: "idle" }
  | { step: "pending" }
  | { step: "failed"; message: string }
  | { step: "done"; name: string; found: Found };

function Results({
  name,
  found: { total, matches },
}: {
  name: string;
  found: Found;
}) {
  if (total === 0) {
    return (
      <p className="text-lg text-muted-foreground">
        Aucune réservation au nom de «&nbsp;{name}&nbsp;».
      </p>
    );
  }
  return (
    <>
      <p className="text-lg text-muted-foreground">
        {total.toLocaleString("fr-FR")}{" "}
        {total > 1 ? "réservations" : "réservation"} au nom de «&nbsp;{name}
        &nbsp;»
        {total > matches.length && ` : les ${matches.length} plus récentes`}
      </p>
      <ul className="mt-4 max-w-3xl">
        {matches.map((match) => (
          <li
            key={match.id}
            className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t py-4"
          >
            <p className="text-lg font-semibold">
              {match.name}{" "}
              <span className="font-normal text-muted-foreground">
                {match.partySize} pers.
              </span>
            </p>
            <p className="text-muted-foreground">{match.phone}</p>
            <p className="w-full">
              {formatDay(match.date)} {match.date.slice(0, 4)} à{" "}
              {formatTime(match.time)} · {STATUS_LABELS[match.status]}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}

/** Finds the reservations of a customer by name, the most recent ones first. */
export function CustomerSearch() {
  const [name, setName] = useState("");
  const [state, setState] = useState<State>({ step: "idle" });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = name.trim();
    if (text.length < SEARCH_MIN_LENGTH) {
      setState({
        step: "failed",
        message: `Saisissez au moins ${SEARCH_MIN_LENGTH} lettres du nom.`,
      });
      return;
    }
    setState({ step: "pending" });
    const result = await callApi<Found>(
      `/api/reservations/search?name=${encodeURIComponent(text)}`,
    );
    setState(
      result.ok
        ? { step: "done", name: text, found: result.data }
        : { step: "failed", message: result.error },
    );
  }

  return (
    <main className="px-4 pt-3 pb-28 md:px-10 md:pt-8 md:pb-16">
      <h1 className="text-4xl display md:text-5xl">Clients</h1>
      <p className="mt-3 max-w-[52ch] text-lg text-muted-foreground">
        Les réservations d&apos;un client, retrouvées par son nom. Les plus
        récentes d&apos;abord.
      </p>
      <form
        role="search"
        onSubmit={handleSubmit}
        className="mt-8 flex max-w-xl gap-2"
      >
        <label htmlFor="customer-name" className="sr-only">
          Nom du client
        </label>
        <Input
          id="customer-name"
          type="search"
          autoComplete="off"
          placeholder="Nom du client"
          value={name}
          onChange={({ target }) => setName(target.value)}
          className={INPUT_CLASSES}
        />
        <Button
          type="submit"
          disabled={state.step === "pending"}
          className="h-12 px-5 text-base"
        >
          {state.step === "pending" ? "Recherche…" : "Chercher"}
        </Button>
      </form>
      <div aria-live="polite" className="mt-8">
        {state.step === "failed" && (
          <p role="alert" className="text-destructive">
            {state.message}
          </p>
        )}
        {state.step === "done" && (
          <Results name={state.name} found={state.found} />
        )}
      </div>
    </main>
  );
}
