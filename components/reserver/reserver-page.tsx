import type { Metadata } from "next";
import { connection } from "next/server";
import { SiteFooter } from "@/components/home/site-footer";
import { listBookableDays, parseBookingChoice } from "@/lib/booking";
import { type Lang, listAlternates } from "@/lib/i18n";
import { RESERVER_TEXTS } from "@/lib/texts/reserver";
import { BookingPage } from "./booking-page";

export function buildReserverMetadata(lang: Lang): Metadata {
  const { title, description } = RESERVER_TEXTS[lang];
  return { title, description, alternates: listAlternates("/reserver") };
}

export type ReserverSearchParams = Promise<
  Record<string, string | string[] | undefined>
>;

export async function ReserverPage({
  lang,
  searchParams,
}: {
  lang: Lang;
  searchParams: ReserverSearchParams;
}) {
  // The bookable days depend on the current day: never prerender them.
  await connection();
  const days = listBookableDays();
  const choice = parseBookingChoice(await searchParams, days);

  return (
    <>
      <BookingPage lang={lang} days={days} initialChoice={choice} />
      <SiteFooter lang={lang} />
    </>
  );
}
