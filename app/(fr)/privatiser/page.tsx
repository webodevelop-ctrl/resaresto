import type { Metadata } from "next";
import Image from "next/image";
import { SiteFooter } from "@/components/home/site-footer";
import { SiteHeader } from "@/components/home/site-header";
import {
  PUBLIC_PARTY_MAX,
  RESTAURANT_PHONE,
  RESTAURANT_PHONE_HREF,
} from "@/lib/booking";

const TITLE = "Privatiser le restaurant | Chez Lina";
const DESCRIPTION = `Pour vos groupes de plus de ${PUBLIC_PARTY_MAX} personnes : anniversaires, repas d'équipe, fêtes de famille. Jusqu'à 40 couverts, du mardi au samedi.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
};

const FACTS = [
  ["Jusqu’à", "40\u00a0couverts"],
  ["Midi ou soir,", "du mardi au\u00a0samedi"],
  ["Un menu unique,", "choisi avec\u00a0Lina"],
];

export default function PrivatisationPage() {
  return (
    <>
      <SiteHeader home="/" solid bookingHref="/reserver" ctaFromStart />
      <main className="pt-18">
        <section className="px-4 pt-16 pb-12 md:px-10 md:pt-22 md:pb-18">
          <h1 className="text-[15vw] display md:text-[min(11vw,9.5rem)]">
            <span className="block">Privatiser </span>
            <span className="block">le restaurant</span>
          </h1>
          <div className="mt-10 md:mt-14 md:grid md:grid-cols-2 md:gap-10">
            <p className="max-w-[28ch] text-xl leading-[1.45] md:col-start-2 md:text-2xl md:leading-[1.45]">
              Pour vos groupes de plus de {PUBLIC_PARTY_MAX}&nbsp;personnes :
              anniversaires, repas d’équipe, fêtes de&nbsp;famille.
            </p>
          </div>
        </section>

        <div className="reveal-photo relative aspect-4/5 overflow-hidden md:aspect-36/19">
          <Image
            src="/photos/salle-banquette.jpg"
            alt="Une salle le soir : des tables dressées le long d'une banquette, sous une lumière chaude."
            fill
            preload
            sizes="(min-width: 768px) 100vw, 120vw"
            className="object-cover object-[22%_100%] md:object-[50%_68%]"
          />
        </div>

        <section
          aria-label="La privatisation en bref"
          className="px-4 py-20 md:px-10 md:py-28"
        >
          <ol className="grid gap-12 md:grid-cols-3 md:gap-10">
            {FACTS.map(([first, second], index) => (
              <li key={first} className="border-t-3 border-foreground pt-6">
                <p aria-hidden className="text-sm text-muted-foreground">
                  0{index + 1}
                </p>
                <h2 className="reveal mt-8 text-4xl display md:mt-22 md:text-[min(2.8vw,2.4rem)] md:leading-[1.05]">
                  <span className="block">{first} </span>
                  <span className="block">{second}</span>
                </h2>
              </li>
            ))}
          </ol>
        </section>

        <section
          data-on-blue
          className="bg-primary px-4 py-20 text-primary-foreground selection:bg-white selection:text-primary md:px-10 md:pt-28 md:pb-30"
        >
          <h2 className="reveal text-[clamp(3rem,7.25vw,6.5rem)] display">
            <span className="block">Parlons de&nbsp;votre </span>
            <span className="block">événement</span>
          </h2>
          <a
            href={RESTAURANT_PHONE_HREF}
            className="mt-12 flex h-18 items-center justify-center bg-white px-10 text-xl font-semibold text-primary hover:bg-[color-mix(in_oklch,white,var(--primary)_12%)] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-white md:mt-14 md:inline-flex"
          >
            Appeler le {RESTAURANT_PHONE}
          </a>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
