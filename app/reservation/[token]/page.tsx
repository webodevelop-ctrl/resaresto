import type { Metadata } from "next";
import { SiteFooter } from "@/components/home/site-footer";
import { ReservationView } from "./reservation-view";

export const metadata: Metadata = {
  title: "Votre réservation | Chez Lina",
  // The address is a secret.
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function ReservationPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return (
    <>
      <ReservationView token={token} />
      <SiteFooter />
    </>
  );
}
