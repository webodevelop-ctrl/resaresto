"use client";

import Image from "next/image";
import { useState } from "react";
import { SiteHeader } from "@/components/home/site-header";
import type { BookingChoice } from "@/lib/booking";
import { BookingForm } from "./booking-form";
import { Confirmation, type ConfirmedBooking } from "./confirmation";

/** The form, then the confirmation in its place once the table is booked. */
export function BookingPage({
  days,
  initialChoice,
}: {
  days: string[];
  initialChoice: BookingChoice;
}) {
  const [booking, setBooking] = useState<ConfirmedBooking | null>(null);

  if (booking) {
    return (
      <>
        {/* A new header: it looks for the opening photo when it mounts. */}
        <SiteHeader key="confirmation" home="/" />
        <Confirmation booking={booking} />
      </>
    );
  }

  return (
    <>
      <SiteHeader key="form" home="/" solid />
      <main className="grid pt-18 md:grid-cols-2">
        <div className="px-4 pt-10 pb-20 md:px-10 md:pt-16 md:pb-28">
          <h1 className="text-[clamp(3rem,6.4vw,6.5rem)] display">
            Réservez votre&nbsp;table.
          </h1>
          <BookingForm
            days={days}
            initialChoice={initialChoice}
            onBooked={setBooking}
          />
        </div>
        <div className="hidden md:sticky md:top-18 md:block md:h-[calc(100svh-4.5rem)]">
          <div className="relative h-full">
            <Image
              src="/photos/salle-tables-nappees.jpg"
              alt="Un coin de la salle : murs en bois, tables nappées de blanc, verres et fleurs séchées."
              fill
              sizes="50vw"
              className="object-cover"
            />
          </div>
        </div>
      </main>
    </>
  );
}
