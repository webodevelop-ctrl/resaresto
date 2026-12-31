"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import {
  BookingDetail,
  LINK_CLASSES,
  PhoneLink,
} from "@/components/booking-detail";
import type { NewReservation } from "@/lib/reservations";

/** What the API returns, as far as this page is concerned. */
export type ConfirmedBooking = NewReservation;

export function Confirmation({ booking }: { booking: ConfirmedBooking }) {
  const titleRef = useRef<HTMLHeadingElement>(null);

  // The form was scrolled down, and its button had the focus.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <BookingDetail title="C'est réservé." titleRef={titleRef} booking={booking}>
      <p className="mt-12 max-w-[34ch] leading-relaxed">
        {booking.email &&
          "Vous allez recevoir un e-mail, avec un lien pour voir ou annuler votre réservation. "}
        Pour un changement, appelez le <PhoneLink />.
      </p>
      <p className="mt-8 flex flex-wrap gap-x-10 gap-y-2 text-lg font-medium">
        <a
          href="/reserver"
          className={`flex min-h-11 items-center ${LINK_CLASSES}`}
        >
          Réserver une autre table
        </a>
        <Link href="/" className={`flex min-h-11 items-center ${LINK_CLASSES}`}>
          Retour à l&apos;accueil
        </Link>
      </p>
    </BookingDetail>
  );
}
