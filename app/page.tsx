import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { BookingBar } from "@/components/home/booking-bar";
import { SiteHeader } from "@/components/home/site-header";
import {
  BOOKING_HREF,
  listBookableDays,
  PUBLIC_PARTY_MAX,
  RESTAURANT_CITY,
  RESTAURANT_MAP_HREF,
  RESTAURANT_PHONE,
  RESTAURANT_PHONE_HREF,
  RESTAURANT_STREET,
  suggestBooking,
} from "@/lib/booking";
import { DESSERTS, MAINS, STARTERS, type Dish } from "@/lib/menu";
import { cn } from "@/lib/utils";

const TITLE = "Chez Lina, bistrot de quartier à Paris";
const DESCRIPTION =
  "Des classiques français, une carte courte. Réservez votre table en ligne, du mardi au samedi, midi et soir.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    siteName: "Chez Lina",
    locale: "fr_FR",
    type: "website",
    url: "/",
  },
};

const HALF_WIDTH = "(min-width: 768px) 50vw, 100vw";

function Photo({
  src,
  alt,
  className,
  sizes = HALF_WIDTH,
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
}) {
  return (
    <div className={cn("reveal-photo relative overflow-hidden", className)}>
      <Image
        src={`/photos/${src}`}
        alt={alt}
        fill
        sizes={sizes}
        className="object-cover"
      />
    </div>
  );
}

function Course({ title, dishes }: { title: string; dishes: Dish[] }) {
  return (
    <div className="px-4 py-16 md:px-10 md:py-28">
      <h3 className="reveal text-4xl display md:text-5xl">{title}</h3>
      <ul className="mt-8 space-y-6 md:mt-12 md:space-y-8">
        {dishes.map(({ name, detail, price }) => (
          <li
            key={name}
            className="reveal flex items-baseline justify-between gap-6"
          >
            <div>
              <p className="text-2xl font-semibold tracking-tight md:text-3xl">
                {name}
              </p>
              {detail && (
                <p className="mt-1 text-lg text-muted-foreground">{detail}</p>
              )}
            </div>
            <p className="text-xl font-medium whitespace-nowrap md:text-2xl">
              {price}&nbsp;€
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function HomePage() {
  // The bookable days depend on the current day: never prerender them.
  await connection();
  const days = listBookableDays();

  return (
    <>
      <SiteHeader />
      <main id="top" className="relative">
        {/* Tells the header whether the page is scrolled. */}
        <div data-top aria-hidden className="absolute top-0 h-2 w-px" />
        <section className="relative isolate flex min-h-svh flex-col justify-between gap-6 overflow-hidden bg-black px-4 pt-24 text-white md:px-10 md:pt-28">
          <Image
            src="/photos/salle-banquette.jpg"
            alt="La salle le soir : des tables dressées le long d'une banquette, sous une lumière chaude."
            fill
            preload
            sizes="(max-aspect-ratio: 3/2) 150vh, 100vw"
            className="hero-photo -z-20 object-cover object-[22%_100%] md:object-bottom"
          />
          <div className="absolute inset-0 -z-10 bg-black/35" />
          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between xl:gap-10">
            <h1 className="text-[min(17.5vw,13svh)] display md:text-[min(12vw,20svh)]">
              <span className="block">Réservez </span>
              <span className="block">votre table </span>
              <span className="block">en ligne</span>
            </h1>
            <p className="text-lg font-medium md:text-2xl xl:shrink-0">
              Bistrot de quartier à&nbsp;Paris,
              <br />
              du mardi au samedi
            </p>
          </div>
          <div>
            <BookingBar days={days} suggestion={suggestBooking(days)} />
            <p className="flex min-h-12 flex-wrap items-center gap-x-1.5 md:min-h-14">
              Plus de {PUBLIC_PARTY_MAX} personnes&nbsp;?
              <a
                href={RESTAURANT_PHONE_HREF}
                className="inline-flex min-h-11 items-center underline underline-offset-4 focus-mark hover:no-underline"
              >
                Appelez le {RESTAURANT_PHONE}
              </a>
            </p>
          </div>
        </section>

        <section className="grid md:grid-cols-2">
          <div className="flex flex-col justify-between gap-8 px-4 py-20 md:px-10 md:py-28">
            <h2 className="reveal text-[clamp(2.75rem,5.6vw,5.5rem)] display">
              Un bistrot de&nbsp;quartier, à&nbsp;Paris.
            </h2>
            <p className="reveal max-w-[34ch] text-xl leading-relaxed md:text-2xl md:leading-relaxed">
              Des classiques français, une carte courte, une adresse simple où
              l&apos;on revient. Du mardi au samedi, midi et soir.
            </p>
          </div>
          <Photo
            src="salle-tables-nappees.jpg"
            alt="Un coin de la salle : murs en bois, tables nappées de blanc, verres et fleurs séchées."
            className="aspect-4/5 md:aspect-auto md:h-[95svh]"
          />
        </section>

        <section id="carte" aria-labelledby="carte-title">
          <div className="grid md:grid-cols-2">
            <h2
              id="carte-title"
              className="reveal px-4 pt-20 text-[clamp(3.5rem,8vw,8.5rem)] display md:px-10 md:pt-28"
            >
              La carte
            </h2>
            <Course title="Entrées" dishes={STARTERS} />
          </div>
          <div className="grid md:grid-cols-2">
            <div className="flex flex-col">
              <Photo
                src="steak-frites.jpg"
                alt="Une bavette tranchée et des frites aux herbes."
                className="aspect-4/3 md:aspect-auto md:min-h-[37.5vw] md:flex-1"
              />
              <Photo
                src="ragout-cocotte.jpg"
                alt="Du bœuf mijoté dans une cocotte rouge, avec du pain."
                className="aspect-4/3 md:aspect-auto md:min-h-[37.5vw] md:flex-1"
              />
            </div>
            <div className="md:sticky md:top-18 md:self-start">
              <Course title="Plats" dishes={MAINS} />
            </div>
          </div>
          <div className="grid items-center md:grid-cols-2">
            <Photo
              src="creme-caramel.jpg"
              alt="Une crème caramel et une feuille de menthe, sur une assiette blanche."
              className="aspect-4/3 md:aspect-auto md:h-full"
            />
            <Course title="Desserts" dishes={DESSERTS} />
          </div>
        </section>

        <Photo
          src="cuisine-dressage.jpg"
          alt="En cuisine, une main tient une casserole au-dessus des assiettes."
          sizes="100vw"
          className="h-[70svh] md:h-[95svh]"
        />

        <section
          id="infos"
          className="grid bg-primary text-primary-foreground selection:bg-white selection:text-primary md:grid-cols-2"
        >
          <div data-on-blue className="px-4 py-20 md:px-10 md:py-28">
            <h2 className="reveal text-[clamp(3rem,6.4vw,6.5rem)] display">
              On vous garde une&nbsp;table.
            </h2>
            <dl className="reveal mt-12 grid gap-x-10 gap-y-8 text-xl md:mt-16 lg:grid-cols-2">
              <div>
                <dt className="font-bold">Midi</dt>
                <dd className="mt-1">
                  Du mardi au samedi
                  <br />
                  Arrivées de 12h00 à 13h30
                </dd>
              </div>
              <div>
                <dt className="font-bold">Soir</dt>
                <dd className="mt-1">
                  Du mardi au samedi
                  <br />
                  Arrivées de 19h30 à 21h00
                </dd>
              </div>
              <div>
                <dt className="font-bold">Adresse</dt>
                <dd className="mt-1">
                  <a
                    href={RESTAURANT_MAP_HREF}
                    className="inline-block underline underline-offset-4 focus-mark hover:no-underline"
                  >
                    {RESTAURANT_STREET}
                    <br />
                    {RESTAURANT_CITY}
                    <span className="sr-only"> (ouvrir le plan)</span>
                  </a>
                </dd>
              </div>
              <div>
                <dt className="font-bold">Téléphone</dt>
                <dd className="mt-1">
                  <a
                    href={RESTAURANT_PHONE_HREF}
                    className="underline underline-offset-4 focus-mark hover:no-underline"
                  >
                    {RESTAURANT_PHONE}
                  </a>
                  <br />
                  Au-delà de {PUBLIC_PARTY_MAX} personnes, appelez‑nous.
                </dd>
              </div>
            </dl>
            <p className="reveal mt-8 text-xl">
              Fermé le dimanche et le lundi.
            </p>
            <a
              href={BOOKING_HREF}
              data-booking
              className="mt-12 flex h-18 items-center justify-center bg-white px-10 text-xl font-semibold text-primary hover:bg-[color-mix(in_oklch,white,var(--primary)_12%)] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-white md:inline-flex"
            >
              Réserver une table
            </a>
          </div>
          <Photo
            src="carton-reserve.jpg"
            alt="Un carton « Réservé » écrit à la main, posé sur une table en bois."
            className="aspect-4/5 md:aspect-auto md:h-full"
          />
        </section>
      </main>
      <footer className="flex flex-wrap items-center justify-between gap-x-10 gap-y-3 bg-foreground px-4 pt-10 pb-24 text-background md:px-10 md:pb-10">
        <p className="text-xl font-extrabold tracking-tight [font-stretch:112%]">
          Chez Lina
        </p>
        <Link
          href="/login"
          className="py-2 underline-offset-4 focus-mark hover:underline"
        >
          Espace équipe
        </Link>
      </footer>
    </>
  );
}
