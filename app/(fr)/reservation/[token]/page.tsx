import {
  buildReservationMetadata,
  ReservationPage,
} from "@/components/reservation/reservation-page";

export const metadata = buildReservationMetadata("fr");

export default function FrenchReservationPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return <ReservationPage lang="fr" params={params} />;
}
