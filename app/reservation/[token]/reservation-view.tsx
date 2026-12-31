"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { LinkedReservation } from "@/app/api/reservations/token/[token]/handler";
import {
  BookingDetail,
  LINK_CLASSES,
  PhoneLink,
} from "@/components/booking-detail";
import { SiteHeader } from "@/components/home/site-header";
import { Button } from "@/components/ui/button";
import { callApi, type ApiResult } from "@/lib/api-client";

const ACTION_CLASSES =
  "h-16 rounded-none px-8 text-lg font-semibold focus-visible:border-transparent focus-visible:ring-0 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-primary";
const INK_CLASSES = `${ACTION_CLASSES} border-0 bg-foreground text-background hover:bg-[color-mix(in_oklch,var(--foreground),white_15%)]`;

export function ReservationView({ token }: { token: string }) {
  const url = `/api/reservations/token/${encodeURIComponent(token)}`;
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [result, setResult] = useState<ApiResult<LinkedReservation> | null>(
    null,
  );

  useEffect(() => {
    let isCurrent = true;
    void callApi<LinkedReservation>(url).then((loaded) => {
      if (isCurrent) setResult(loaded);
    });
    return () => {
      isCurrent = false;
    };
  }, [url]);

  async function retry() {
    setResult(null);
    setResult(await callApi<LinkedReservation>(url));
  }

  function handleCancelled(reservation: LinkedReservation) {
    setResult({ ok: true, data: reservation });
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "instant" });
      titleRef.current?.focus({ preventScroll: true });
    });
  }

  if (!result?.ok) {
    return (
      <>
        <SiteHeader key="message" home="/" solid />
        <main className="min-h-[80svh] px-4 pt-28 pb-20 md:px-10 md:pt-36">
          {result ? (
            <div role="alert">
              <h1 className="text-[clamp(2.75rem,5.6vw,5.5rem)] display">
                Votre réservation ne&nbsp;s&apos;affiche&nbsp;pas.
              </h1>
              <p className="mt-6 max-w-[34ch] text-xl leading-relaxed">
                {result.error}
              </p>
              <Button onClick={retry} className={`mt-10 ${INK_CLASSES}`}>
                Réessayer
              </Button>
              <p className="mt-8 text-lg font-medium">
                <Link
                  href="/reserver"
                  className={`inline-flex min-h-11 items-center ${LINK_CLASSES}`}
                >
                  Réserver une table
                </Link>
              </p>
            </div>
          ) : (
            <p role="status" className="text-xl text-muted-foreground">
              Chargement de votre réservation…
            </p>
          )}
        </main>
      </>
    );
  }

  const reservation = result.data;
  const isCancelled = reservation.status === "cancelled";
  return (
    <>
      {/* A new header: it looks for the booking action when it mounts. */}
      <SiteHeader
        key={isCancelled ? "cancelled" : "booked"}
        home="/"
        bookingHref="/reserver"
      />
      <BookingDetail
        title={isCancelled ? "C'est annulé." : "Votre table."}
        titleRef={titleRef}
        booking={reservation}
      >
        {isCancelled ? (
          <>
            <p className="mt-12 max-w-[34ch] leading-relaxed">
              Votre réservation est annulée. Vous n&apos;avez rien d&apos;autre
              à faire.
            </p>
            <Link
              href="/reserver"
              data-booking
              className="mt-8 flex h-18 items-center justify-center bg-primary px-10 text-lg font-semibold text-primary-foreground hover:bg-[color-mix(in_oklch,var(--primary),black_15%)] focus-visible:outline-3 focus-visible:-outline-offset-6 focus-visible:outline-white md:inline-flex"
            >
              Réserver une table
            </Link>
          </>
        ) : (
          <>
            {reservation.cancellable ? (
              <CancelAction url={url} onCancelled={handleCancelled} />
            ) : (
              <p className="mt-12 max-w-[34ch] leading-relaxed">
                Cette réservation ne peut plus être annulée en ligne. Une
                question&nbsp;? Appelez le <PhoneLink />.
              </p>
            )}
            <p className="mt-8 flex flex-wrap gap-x-10 gap-y-2 text-lg font-medium">
              <Link
                href="/reserver"
                className={`flex min-h-11 items-center ${LINK_CLASSES}`}
              >
                Réserver une autre table
              </Link>
              <Link
                href="/"
                className={`flex min-h-11 items-center ${LINK_CLASSES}`}
              >
                Retour à l&apos;accueil
              </Link>
            </p>
          </>
        )}
      </BookingDetail>
    </>
  );
}

/** Cancelling is final: the button asks once more, in place. */
function CancelAction({
  url,
  onCancelled,
}: {
  url: string;
  onCancelled: (reservation: LinkedReservation) => void;
}) {
  const openRef = useRef<HTMLButtonElement>(null);
  const [isAsking, setIsAsking] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function cancel() {
    setPending(true);
    setError(null);
    const result = await callApi<LinkedReservation>(url, { method: "DELETE" });
    if (result.ok) {
      onCancelled(result.data);
      return;
    }
    setPending(false);
    setError(result.error);
  }

  function keep() {
    setIsAsking(false);
    setError(null);
    requestAnimationFrame(() => openRef.current?.focus());
  }

  return (
    <div className="mt-12">
      <p className="max-w-[34ch] leading-relaxed">
        Un empêchement&nbsp;? Vous pouvez annuler jusqu&apos;au jour même. Pour
        un changement, appelez le <PhoneLink />.
      </p>
      {isAsking ? (
        <div
          role="group"
          aria-labelledby="cancel-question"
          className="mt-8 space-y-4"
        >
          <p id="cancel-question" className="font-semibold">
            Annuler cette réservation&nbsp;? Votre table sera libérée.
          </p>
          <div className="flex flex-col gap-4 lg:flex-row">
            <Button
              autoFocus
              aria-describedby="cancel-question"
              onClick={cancel}
              disabled={pending}
              className={INK_CLASSES}
            >
              {pending ? "Annulation en cours…" : "Oui, annuler"}
            </Button>
            <Button
              variant="outline"
              onClick={keep}
              disabled={pending}
              className={`${ACTION_CLASSES} border-foreground`}
            >
              Non, garder
            </Button>
          </div>
        </div>
      ) : (
        <Button
          ref={openRef}
          variant="outline"
          onClick={() => setIsAsking(true)}
          className={`mt-8 w-full border-foreground md:w-auto ${ACTION_CLASSES}`}
        >
          Annuler ma réservation
        </Button>
      )}
      <div role="alert">
        {error && <p className="mt-4 text-destructive">{error}</p>}
      </div>
    </div>
  );
}
