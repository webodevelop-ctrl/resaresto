import type { Metadata } from "next";
import { SiteFooter } from "@/components/home/site-footer";
import { ReservationView } from "@/components/reservation/reservation-view";
import type { Lang } from "@/lib/i18n";
import { RESERVATION_TEXTS } from "@/lib/texts/reservation";

/** The address is a secret: no metadata may contain or spread it. */
export function buildReservationMetadata(lang: Lang): Metadata {
  return {
    title: RESERVATION_TEXTS[lang].title,
    robots: { index: false, follow: false },
    referrer: "no-referrer",
  };
}

export async function ReservationPage({
  lang,
  params,
}: {
  lang: Lang;
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return (
    <>
      <ReservationView lang={lang} token={token} />
      <SiteFooter lang={lang} />
    </>
  );
}
