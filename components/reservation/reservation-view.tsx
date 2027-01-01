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
import { type Lang, localizePath } from "@/lib/i18n";
import { RESERVATION_TEXTS } from "@/lib/texts/reservation";

const ACTION_CLASSES =
  "h-16 rounded-none px-8 text-lg font-semibold focus-visible:border-transparent focus-visible:ring-0 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-primary";
const INK_CLASSES = `${ACTION_CLASSES} border-0 bg-foreground text-background hover:bg-[color-mix(in_oklch,var(--foreground),white_15%)]`;

export function ReservationView({
  lang,
  token,
}: {
  lang: Lang;
  token: string;
}) {
  const texts = RESERVATION_TEXTS[lang];
  const homeHref = localizePath(lang, "/");
  const bookingHref = localizePath(lang, "/reserver");
  const translatedPath = `/reservation/${token}`;
  const url = `/api/reservations/token/${encodeURIComponent(token)}`;
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [result, setResult] = useState<ApiResult<LinkedReservation> | null>(
    null,
  );

  useEffect(() => {
    let isCurrent = true;
    void callApi<LinkedReservation>(url, { lang }).then((loaded) => {
      if (isCurrent) setResult(loaded);
    });
    return () => {
      isCurrent = false;
    };
  }, [url, lang]);

  async function retry() {
    setResult(null);
    setResult(await callApi<LinkedReservation>(url, { lang }));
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
        <SiteHeader
          key="message"
          lang={lang}
          translatedPath={translatedPath}
          home={homeHref}
          bookingHref={bookingHref}
          solid
        />
        <main className="min-h-[80svh] px-4 pt-28 pb-20 md:px-10 md:pt-36">
          {result ? (
            <div role="alert">
              <h1 className="text-[clamp(2.75rem,5.6vw,5.5rem)] display">
                {texts.errorTitle}
              </h1>
              <p className="mt-6 max-w-[34ch] text-xl leading-relaxed">
                {result.error}
              </p>
              <Button onClick={retry} className={`mt-10 ${INK_CLASSES}`}>
                {texts.retry}
              </Button>
              <p className="mt-8 text-lg font-medium">
                <Link
                  href={bookingHref}
                  className={`inline-flex min-h-11 items-center ${LINK_CLASSES}`}
                >
                  {texts.book}
                </Link>
              </p>
            </div>
          ) : (
            <p role="status" className="text-xl text-muted-foreground">
              {texts.loading}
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
        lang={lang}
        translatedPath={translatedPath}
        home={homeHref}
        bookingHref={bookingHref}
      />
      <BookingDetail
        lang={lang}
        title={isCancelled ? texts.cancelledTitle : texts.bookedTitle}
        titleRef={titleRef}
        booking={reservation}
      >
        {isCancelled ? (
          <>
            <p className="mt-12 max-w-[34ch] leading-relaxed">
              {texts.cancelled}
            </p>
            <Link
              href={bookingHref}
              data-booking
              className="mt-8 flex h-18 items-center justify-center bg-primary px-10 text-lg font-semibold text-primary-foreground hover:bg-[color-mix(in_oklch,var(--primary),black_15%)] focus-visible:outline-3 focus-visible:-outline-offset-6 focus-visible:outline-white md:inline-flex"
            >
              {texts.book}
            </Link>
          </>
        ) : (
          <>
            {reservation.cancellable ? (
              <CancelAction
                lang={lang}
                url={url}
                onCancelled={handleCancelled}
              />
            ) : (
              <p className="mt-12 max-w-[34ch] leading-relaxed">
                {texts.notCancellable} <PhoneLink />.
              </p>
            )}
            <p className="mt-8 flex flex-wrap gap-x-10 gap-y-2 text-lg font-medium">
              <Link
                href={bookingHref}
                className={`flex min-h-11 items-center ${LINK_CLASSES}`}
              >
                {texts.bookAnother}
              </Link>
              <Link
                href={homeHref}
                className={`flex min-h-11 items-center ${LINK_CLASSES}`}
              >
                {texts.backHome}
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
  lang,
  url,
  onCancelled,
}: {
  lang: Lang;
  url: string;
  onCancelled: (reservation: LinkedReservation) => void;
}) {
  const texts = RESERVATION_TEXTS[lang];
  const openRef = useRef<HTMLButtonElement>(null);
  const [isAsking, setIsAsking] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function cancel() {
    setPending(true);
    setError(null);
    const result = await callApi<LinkedReservation>(url, {
      method: "DELETE",
      lang,
    });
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
        {texts.cancelHint} <PhoneLink />.
      </p>
      {isAsking ? (
        <div
          role="group"
          aria-labelledby="cancel-question"
          className="mt-8 space-y-4"
        >
          <p id="cancel-question" className="font-semibold">
            {texts.cancelQuestion}
          </p>
          <div className="flex flex-col gap-4 lg:flex-row">
            <Button
              autoFocus
              aria-describedby="cancel-question"
              onClick={cancel}
              disabled={pending}
              className={INK_CLASSES}
            >
              {pending ? texts.cancelling : texts.confirmCancel}
            </Button>
            <Button
              variant="outline"
              onClick={keep}
              disabled={pending}
              className={`${ACTION_CLASSES} border-foreground`}
            >
              {texts.keep}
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
          {texts.cancel}
        </Button>
      )}
      <div role="alert">
        {error && <p className="mt-4 text-destructive">{error}</p>}
      </div>
    </div>
  );
}
