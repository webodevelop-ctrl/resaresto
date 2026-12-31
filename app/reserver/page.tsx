import type { Metadata } from "next";
import { connection } from "next/server";
import { SiteFooter } from "@/components/home/site-footer";
import { listBookableDays, parseBookingChoice } from "@/lib/booking";
import { BookingPage } from "./booking-page";

export const metadata: Metadata = {
  title: "Réserver une table | Chez Lina",
  description:
    "Choisissez le jour, l'heure et le nombre de personnes : votre table chez Lina est réservée aussitôt.",
};

export default async function ReserverPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  // The bookable days depend on the current day: never prerender them.
  await connection();
  const days = listBookableDays();
  const choice = parseBookingChoice(await searchParams, days);

  return (
    <>
      <BookingPage days={days} initialChoice={choice} />
      <SiteFooter />
    </>
  );
}
