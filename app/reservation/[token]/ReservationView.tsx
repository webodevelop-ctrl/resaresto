"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ErrorMessage from "@/components/ErrorMessage";
import ReservationDetails, {
  type ReservationSummary,
} from "@/components/ReservationDetails";
import {
  BUTTON_PRIMARY,
  BUTTON_SECONDARY,
  CLIENT_TITLE,
} from "@/components/styles";
import { api } from "@/lib/dashboard/api";
import type { Status } from "@/lib/reservations/status";
import { restaurant } from "@/lib/restaurant";

type Data = {
  reservation: ReservationSummary & { status: Status };
  cancellable: boolean;
  /** Only in the answer to a cancellation. */
  emailSent?: boolean;
};

const NO_ANSWER =
  "Nous n’avons pas reçu de réponse. Vérifiez l’état affiché avant de réessayer.";

// A stable ref: it runs when the element appears.
const focusOnMount = (element: HTMLElement | null) => element?.focus();

const call = (
  <a
    href={restaurant.phoneHref}
    className="whitespace-nowrap underline underline-offset-4"
  >
    {restaurant.phone}
  </a>
);

const home = (
  <Link href="/" className={`mt-10 ${BUTTON_PRIMARY}`}>
    Retour à l’accueil
  </Link>
);

export default function ReservationView({ token }: { token: string }) {
  const url = `/api/reservations/token/${encodeURIComponent(token)}`;
  const [data, setData] = useState<Data | null>(null);
  const [loadError, setLoadError] = useState<{
    status: number;
    message: string;
  } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [kept, setKept] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reading cancels nothing: a mail scanner may open this page.
  useEffect(() => {
    let stale = false;
    void api<Data>(url).then((result) => {
      if (stale) return;
      if (result.ok) {
        setData(result.data);
        setLoadError(null);
      } else {
        setLoadError({ status: result.status, message: result.error });
      }
    });
    return () => {
      stale = true;
    };
  }, [url, attempt]);

  const reload = () => setAttempt((count) => count + 1);

  async function cancel() {
    if (pending) return;
    setPending(true);
    setError(null);
    const result = await api<Data>(url, { method: "DELETE" });
    setPending(false);
    setConfirming(false);
    if (result.ok) return setData(result.data);
    setError(result.status ? result.error : NO_ANSWER);
    reload();
  }

  if (loadError?.status === 404) {
    return (
      <div className="max-w-xl">
        <h1 className={CLIENT_TITLE}>Réservation introuvable</h1>
        <p className="mt-8 text-xl leading-relaxed">
          Vérifiez le lien reçu par e-mail, ou appelez le {call}.
        </p>
        {home}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-xl">
        <h1 className={CLIENT_TITLE}>Votre réservation</h1>
        {loadError ? (
          <>
            <p className="mt-8 text-xl leading-relaxed">{loadError.message}</p>
            <button
              type="button"
              onClick={reload}
              className={`mt-6 ${BUTTON_SECONDARY}`}
            >
              Réessayer
            </button>
          </>
        ) : (
          <>
            <p role="status" className="sr-only">
              Chargement de la réservation…
            </p>
            <div aria-hidden="true" className="bg-muted mt-10 h-64" />
          </>
        )}
      </div>
    );
  }

  const { reservation, cancellable, emailSent } = data;
  const cancelled = reservation.status === "cancelled";
  // True once this visit cancelled it.
  const justCancelled = emailSent !== undefined;

  return (
    <div className="max-w-xl">
      <h1
        // A new key remounts the title, which then takes the focus.
        key={justCancelled ? "done" : "view"}
        ref={justCancelled ? focusOnMount : undefined}
        tabIndex={-1}
        className={CLIENT_TITLE}
      >
        {cancelled ? "Réservation annulée" : "Votre réservation"}
      </h1>
      <ReservationDetails reservation={reservation} />

      <div className="mt-10">
        <ErrorMessage message={error} />
        {cancelled ? (
          <>
            <p className="text-xl leading-relaxed">
              {emailSent
                ? "Votre table est libérée. Un e-mail vous le confirme."
                : justCancelled && reservation.email
                  ? "Votre table est libérée. L’e-mail d’annulation n’a pas pu être envoyé, mais l’annulation est enregistrée."
                  : "Cette réservation est annulée."}{" "}
              Pour toute question, appelez le {call}.
            </p>
            {home}
          </>
        ) : !cancellable ? (
          <>
            <p className="text-xl leading-relaxed">
              Cette réservation ne peut plus être annulée en ligne. Pour toute
              question, appelez le {call}.
            </p>
            {home}
          </>
        ) : confirming ? (
          <>
            <p className="text-xl font-medium">
              Annuler la réservation ? C’est définitif.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                // Not `disabled`, which would drop the keyboard focus.
                aria-disabled={pending}
                onClick={cancel}
                className={`aria-disabled:opacity-50 ${BUTTON_PRIMARY}`}
              >
                {pending ? "Annulation en cours…" : "Oui, annuler"}
              </button>
              <button
                ref={focusOnMount}
                type="button"
                onClick={() => {
                  if (pending) return;
                  setConfirming(false);
                  setKept(true);
                }}
                className={BUTTON_SECONDARY}
              >
                Garder
              </button>
            </div>
          </>
        ) : (
          <button
            ref={kept ? focusOnMount : undefined}
            type="button"
            onClick={() => {
              setError(null);
              setConfirming(true);
            }}
            className={BUTTON_PRIMARY}
          >
            Annuler la réservation
          </button>
        )}
      </div>
    </div>
  );
}
