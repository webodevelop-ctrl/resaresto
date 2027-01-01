import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { buildSiteMetadata, RootDocument } from "@/components/root-document";
import {
  BOOKING_HREF,
  RESTAURANT_PHONE,
  RESTAURANT_PHONE_HREF,
} from "@/lib/booking";

export const metadata: Metadata = {
  ...buildSiteMetadata("fr"),
  title: "Page introuvable | Chez Lina",
};

/** Any unknown address. It has no layout: it renders the whole document. */
export default function GlobalNotFound() {
  return (
    <RootDocument lang="fr">
      <main className="relative isolate flex min-h-svh flex-col justify-between gap-10 overflow-hidden bg-black px-4 pb-10 text-white md:px-10">
        <Image
          src="/photos/salle-banquette.jpg"
          alt=""
          fill
          preload
          sizes="(max-aspect-ratio: 3/2) 150vh, 100vw"
          className="-z-20 object-cover object-[22%_100%] md:object-bottom"
        />
        <div className="absolute inset-0 -z-10 bg-black/35" />
        <Link
          href="/"
          className="flex h-18 items-center self-start text-2xl font-extrabold tracking-tight [font-stretch:112%] focus-mark md:text-3xl"
        >
          Chez Lina
        </Link>
        <div>
          <h1 className="text-[clamp(3rem,8vw,8.5rem)] display">
            Cette page n’existe&nbsp;pas.
          </h1>
          <p className="mt-6 max-w-[34ch] text-xl leading-relaxed md:text-2xl md:leading-relaxed">
            Pour une table, réservez depuis l’accueil ou appelez le{" "}
            <a
              href={RESTAURANT_PHONE_HREF}
              className="whitespace-nowrap underline underline-offset-4 focus-mark hover:no-underline"
            >
              {RESTAURANT_PHONE}
            </a>
            .
          </p>
          <div className="mt-10 flex flex-col gap-x-10 gap-y-4 md:flex-row md:items-center">
            <Link
              href={`/${BOOKING_HREF}`}
              className="flex h-18 items-center justify-center bg-primary px-10 text-lg font-semibold hover:bg-[color-mix(in_oklch,var(--primary),black_15%)] focus-visible:outline-3 focus-visible:-outline-offset-6 focus-visible:outline-white"
            >
              Réserver une table
            </Link>
            <Link
              href="/"
              className="flex min-h-11 items-center self-start text-lg font-medium underline underline-offset-6 focus-mark hover:no-underline md:self-auto"
            >
              Retour à l’accueil
            </Link>
          </div>
        </div>
      </main>
    </RootDocument>
  );
}
