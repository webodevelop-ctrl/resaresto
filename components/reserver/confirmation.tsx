"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import {
  BookingDetail,
  LINK_CLASSES,
  PhoneLink,
} from "@/components/booking-detail";
import { type Lang, localizePath } from "@/lib/i18n";
import type { NewReservation } from "@/lib/reservations";
import { RESERVER_TEXTS } from "@/lib/texts/reserver";

/** What the API returns, as far as this page is concerned. */
export type ConfirmedBooking = NewReservation;

export function Confirmation({
  lang,
  booking,
}: {
  lang: Lang;
  booking: ConfirmedBooking;
}) {
  const texts = RESERVER_TEXTS[lang];
  const titleRef = useRef<HTMLHeadingElement>(null);

  // The form was scrolled down, and its button had the focus.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <BookingDetail
      lang={lang}
      title={texts.booked}
      titleRef={titleRef}
      booking={booking}
    >
      <p className="mt-12 max-w-[34ch] leading-relaxed">
        {booking.email && `${texts.emailSent} `}
        {texts.change} <PhoneLink />.
      </p>
      <p className="mt-8 flex flex-wrap gap-x-10 gap-y-2 text-lg font-medium">
        <a
          href={localizePath(lang, "/reserver")}
          className={`flex min-h-11 items-center ${LINK_CLASSES}`}
        >
          {texts.bookAnother}
        </a>
        <Link
          href={localizePath(lang, "/")}
          className={`flex min-h-11 items-center ${LINK_CLASSES}`}
        >
          {texts.backHome}
        </Link>
      </p>
    </BookingDetail>
  );
}
