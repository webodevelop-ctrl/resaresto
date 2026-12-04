import type { Metadata } from "next";
import ClientHeader from "@/components/ClientHeader";
import { GUTTER } from "@/components/styles";
import ReservationView from "./ReservationView";

export const metadata: Metadata = {
  title: "Votre réservation, Chez Lina",
  // The address is a secret: keep it out of search engines and referrers.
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
      <ClientHeader />
      <main className={`pt-10 pb-28 md:pt-20 md:pb-48 ${GUTTER}`}>
        <ReservationView token={token} />
      </main>
    </>
  );
}
