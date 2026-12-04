import Link from "next/link";
import ReservationDetails from "@/components/ReservationDetails";
import { BUTTON_PRIMARY, CLIENT_TITLE } from "@/components/styles";
import type { Reservation } from "@/lib/reservations/repository";
import { restaurant } from "@/lib/restaurant";

// Replacing the form moves the focus to the title. Stable, so it runs once.
const focusOnMount = (element: HTMLHeadingElement | null) => element?.focus();

/** The summary that takes the place of the form. */
export default function Confirmation({
  reservation,
  emailSent,
}: {
  reservation: Reservation;
  emailSent: boolean;
}) {
  const call = (
    <a
      href={restaurant.phoneHref}
      className="whitespace-nowrap underline underline-offset-4"
    >
      {restaurant.phone}
    </a>
  );

  return (
    <div className="max-w-xl">
      <h1 ref={focusOnMount} tabIndex={-1} className={CLIENT_TITLE}>
        Votre table est réservée
      </h1>
      <ReservationDetails reservation={reservation} />
      <p className="mt-10 text-xl leading-relaxed">
        {emailSent ? (
          <>
            Un e-mail de confirmation vous est envoyé, avec un lien pour
            annuler. Vous pouvez aussi appeler le {call}.
          </>
        ) : (
          <>
            L’e-mail de confirmation n’a pas pu être envoyé : notez la date et
            l’heure. Pour annuler, appelez le {call}.
          </>
        )}
      </p>
      <Link href="/" className={`mt-10 ${BUTTON_PRIMARY}`}>
        Retour à l’accueil
      </Link>
    </div>
  );
}
