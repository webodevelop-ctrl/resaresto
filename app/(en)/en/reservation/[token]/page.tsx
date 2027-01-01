import {
  buildReservationMetadata,
  ReservationPage,
} from "@/components/reservation/reservation-page";

export const metadata = buildReservationMetadata("en");

export default function EnglishReservationPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return <ReservationPage lang="en" params={params} />;
}
