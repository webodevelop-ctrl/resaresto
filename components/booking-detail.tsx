import Image from "next/image";
import type { ReactNode, Ref } from "react";
import {
  formatLongDay,
  formatPartySize,
  formatTime,
  RESTAURANT_CITY,
  RESTAURANT_MAP_HREF,
  RESTAURANT_PHONE,
  RESTAURANT_PHONE_HREF,
  RESTAURANT_STREET,
} from "@/lib/booking";
import type { NewReservation } from "@/lib/reservations";

export const LINK_CLASSES =
  "underline underline-offset-4 focus-mark hover:no-underline";

export function PhoneLink() {
  return (
    <a
      href={RESTAURANT_PHONE_HREF}
      className={`whitespace-nowrap ${LINK_CLASSES}`}
    >
      {RESTAURANT_PHONE}
    </a>
  );
}

/**
 * A booked table: the opening photo of the home page with the title, then the
 * reservation on white. The children follow the details.
 */
export function BookingDetail({
  title,
  titleRef,
  booking,
  children,
}: {
  title: string;
  titleRef?: Ref<HTMLHeadingElement>;
  booking: Pick<NewReservation, "date" | "time" | "partySize" | "name"> &
    Partial<NewReservation>;
  children: ReactNode;
}) {
  const details = [
    ["Nom", booking.name],
    ["Téléphone", booking.phone],
    ["E-mail", booking.email],
    ["Note", booking.note],
  ].filter(([, value]) => value);

  return (
    <main id="top" className="relative">
      {/* Tells the header whether the page is scrolled. */}
      <div data-top aria-hidden className="absolute top-0 h-2 w-px" />
      <section className="relative isolate flex h-[55svh] min-h-80 flex-col justify-end overflow-hidden bg-black px-4 pt-24 pb-8 text-white md:h-[65svh] md:px-10 md:pb-10">
        <Image
          src="/photos/salle-banquette.jpg"
          alt="La salle le soir : des tables dressées le long d'une banquette, sous une lumière chaude."
          fill
          preload
          sizes="(max-aspect-ratio: 3/2) 100vh, 100vw"
          className="hero-photo -z-20 object-cover object-[22%_100%] md:object-[50%_60%]"
        />
        <div className="absolute inset-0 -z-10 bg-black/35" />
        <h1
          ref={titleRef}
          tabIndex={-1}
          className="text-[min(17.5vw,13svh)] display outline-none md:text-[min(12vw,20svh)]"
        >
          {title}
        </h1>
      </section>

      <section className="grid gap-12 px-4 py-12 md:grid-cols-2 md:gap-0 md:px-0 md:py-28">
        <div className="md:px-10">
          <h2 className="text-[clamp(2.75rem,5.6vw,5.5rem)] display">
            <span className="block first-letter:uppercase">
              {/* The day number stays with its month. */}
              {formatLongDay(booking.date).replace(/ (?=\S+$)/, "\u00a0")}
            </span>
            <span className="block">à&nbsp;{formatTime(booking.time)}</span>
          </h2>
          <p className="mt-6 text-xl md:text-2xl">
            Une table pour {formatPartySize(booking.partySize)}.
          </p>
        </div>
        <div className="text-xl md:px-10">
          <dl className="grid gap-x-10 gap-y-8 lg:grid-cols-2">
            {details.map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="font-bold">{label}</dt>
                <dd className="mt-1 wrap-break-word whitespace-pre-line">
                  {value}
                </dd>
              </div>
            ))}
            <div>
              <dt className="font-bold">Adresse</dt>
              <dd className="mt-1">
                <a
                  href={RESTAURANT_MAP_HREF}
                  className={`inline-block ${LINK_CLASSES}`}
                >
                  {RESTAURANT_STREET}
                  <br />
                  {RESTAURANT_CITY}
                  <span className="sr-only"> (ouvrir le plan)</span>
                </a>
              </dd>
            </div>
          </dl>
          {children}
        </div>
      </section>
    </main>
  );
}
