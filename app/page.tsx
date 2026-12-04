import { Phone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ActionBar } from "@/components/ActionBar";
import { menu, type MenuSection } from "@/lib/menu";
import { restaurant } from "@/lib/restaurant";

const RESERVE_LABEL = "Réserver une table";
const FINAL_RESERVE_ID = "reserver-final";
const GUTTER = "px-5 sm:px-8 lg:px-12";
const TITLE =
  "text-[clamp(3rem,9vw,7.5rem)] leading-[0.92] font-black tracking-[-0.04em]";

// The caller sets the display, so that "hidden" is never overridden.
function ReserveLink({ className }: { className: string }) {
  return (
    <Link
      href="/reserver"
      className={`bg-primary text-primary-foreground min-h-12 items-center justify-center px-2 md:px-7 font-extrabold transition-colors hover:bg-[oklch(0.4_0.23_264)] ${className}`}
    >
      {RESERVE_LABEL}
    </Link>
  );
}

function Photo({
  src,
  alt,
  width,
  height,
  className = "",
  sizes = "(min-width: 1024px) 50vw, 100vw",
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  sizes?: string;
}) {
  return (
    <Image
      src={`/photos/${src}`}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      className={`reveal w-full object-cover ${className}`}
    />
  );
}

function Dishes({ section }: { section: MenuSection }) {
  return (
    <div>
      <h3 className="text-2xl font-extrabold tracking-[-0.02em]">
        {section.title}
      </h3>
      <ul className="mt-8 space-y-7">
        {section.dishes.map((dish) => (
          <li
            key={dish.name}
            className="flex items-baseline justify-between gap-6"
          >
            <span className="text-[clamp(1.375rem,2.4vw,2rem)] leading-tight font-medium tracking-[-0.02em]">
              {dish.name}
            </span>
            <span className="shrink-0 text-lg tabular-nums">
              {dish.price} €
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function HomePage() {
  const navLink =
    "min-h-11 items-center font-medium underline-offset-4 hover:underline";

  return (
    <div className="pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0">
      <a
        href="#contenu"
        className="bg-background sr-only z-50 px-4 py-3 font-medium focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Aller au contenu
      </a>

      <header
        className={`bg-background z-40 sticky top-0 flex h-16 items-center justify-between gap-4 md:h-20 ${GUTTER}`}
      >
        <a
          href="#"
          className="inline-flex min-h-11 items-center text-xl font-black tracking-[-0.03em] whitespace-nowrap"
        >
          {restaurant.name}
        </a>
        <nav
          aria-label="Principale"
          className="flex items-center gap-5 md:gap-9"
        >
          <a href="#carte" className={`${navLink} inline-flex`}>
            Carte
          </a>
          <a href="#infos" className={`${navLink} inline-flex`}>
            Infos
          </a>
          <a
            href={restaurant.phoneHref}
            className={`${navLink} hidden tabular-nums lg:inline-flex`}
          >
            {restaurant.phone}
          </a>
          <ReserveLink className="hidden md:inline-flex" />
        </nav>
      </header>

      <ActionBar hideWhenVisible={FINAL_RESERVE_ID}>
        <ReserveLink className="flex min-h-14 flex-1 whitespace-nowrap text-base min-[380px]:text-lg" />
        <a
          href={restaurant.phoneHref}
          className="bg-foreground/10 inline-flex min-h-14 items-center gap-2 px-3 font-extrabold min-[380px]:px-5 min-[380px]:text-lg"
        >
          <Phone
            aria-hidden="true"
            className="hidden size-5 min-[360px]:block"
          />
          Appeler
        </a>
      </ActionBar>

      <main id="contenu">
        <section className="relative isolate flex h-[calc(100svh-9rem)] min-h-[17rem] flex-col justify-end overflow-hidden text-white md:h-[calc(100svh-5rem)]">
          <div className="absolute inset-0 -z-10 bg-black">
            <Image
              src="/photos/salle-lampes.jpg"
              alt=""
              fill
              preload
              sizes="(max-aspect-ratio: 1/1) 250vw, 100vw"
              className="object-cover object-[30%_50%] landscape:object-center"
            />
            {/* Flat veil so the white type keeps its contrast. */}
            <div className="absolute inset-0 bg-black/55" />
          </div>
          <div className={`pb-6 md:pb-8 ${GUTTER}`}>
            <h1 className="rise text-[calc((100vw-2.5rem)/2.4)] leading-[0.82] font-black tracking-[-0.04em] landscape:text-[min(calc((100vw-6rem)/4.6),42svh)] landscape:whitespace-nowrap">
              Chez Lina
            </h1>
            <div className="mt-5 flex items-end justify-between gap-5">
              <div>
                <p className="text-xl font-medium md:text-2xl">
                  Bistrot à Paris, midi et soir.
                </p>
                <p className="mt-1 flex flex-wrap gap-x-5 md:text-lg">
                  <span>{restaurant.openDays}</span>
                  <span>{restaurant.street}</span>
                </p>
              </div>
              <ReserveLink className="hidden min-h-14 px-9 text-lg focus-visible:outline-white md:inline-flex" />
            </div>
          </div>
        </section>

        <section
          className={`grid gap-16 py-28 md:py-48 lg:grid-cols-12 lg:gap-8 ${GUTTER}`}
        >
          <div className="lg:col-span-7 lg:self-center">
            <p className="max-w-[18ch] text-[clamp(2.25rem,5.6vw,5rem)] leading-[1.02] font-extrabold tracking-[-0.035em] text-balance">
              Réservez en ligne, c’est confirmé aussitôt.
            </p>
            <p className="text-muted-foreground mt-8 max-w-[44ch] text-xl leading-relaxed md:mt-12">
              Jusqu’à 8 personnes, sans créer de compte. Pour un plus grand
              groupe, appelez le{" "}
              <a
                href={restaurant.phoneHref}
                className="text-foreground whitespace-nowrap underline underline-offset-4"
              >
                {restaurant.phone}
              </a>
              .
            </p>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <Photo
              src="salle-lampe-orange.jpg"
              alt="Table en marbre, chaise verte et petite lampe allumée"
              width={2400}
              height={3600}
              sizes="(min-width: 1024px) 33vw, 100vw"
              className="aspect-[3/4]"
            />
          </div>
        </section>

        <section
          id="carte"
          aria-labelledby="titre-carte"
          className="scroll-mt-8"
        >
          <h2 id="titre-carte" className={`${TITLE} ${GUTTER}`}>
            La carte
          </h2>
          <p className={`text-muted-foreground mt-4 ${GUTTER}`}>
            Photos d’illustration.
          </p>

          <div className="mt-10 grid items-center gap-10 md:mt-16 lg:grid-cols-2 lg:gap-0">
            <Photo
              src="salade-bougie.jpg"
              alt="Assiette de crudités éclairée à la bougie"
              width={2400}
              height={3202}
              className="aspect-[3/2] object-[50%_75%] md:aspect-[4/3]"
            />
            <div className="px-5 sm:px-8 lg:px-[12%]">
              <Dishes section={menu.starters} />
            </div>
          </div>

          <div className="mt-20 md:mt-24">
            <div className={`grid gap-14 lg:grid-cols-12 lg:gap-8 ${GUTTER}`}>
              <div className="order-2 lg:order-1 lg:col-span-5 lg:self-center">
                <Dishes section={menu.mains} />
              </div>
              <div className="order-1 -mx-5 sm:-mx-8 lg:order-2 lg:col-span-6 lg:col-start-7 lg:mx-0">
                <Photo
                  src="canard.jpg"
                  alt="Magret tranché et cuisse de canard, nappés de jus à table"
                  width={2400}
                  height={1600}
                  className="aspect-[3/2]"
                />
              </div>
            </div>
            <Photo
              src="steak-frites.jpg"
              alt="Pièce de bœuf grillée et frites"
              width={2400}
              height={1600}
              sizes="100vw"
              className="mt-8 aspect-[4/3] md:mt-16 md:aspect-[21/9]"
            />
          </div>

          <div className="mt-20 grid items-center gap-14 md:mt-24 lg:grid-cols-2 lg:gap-0">
            <div className="px-5 sm:px-8 lg:px-[12%]">
              <Dishes section={menu.desserts} />
            </div>
            <Photo
              src="dessert-chocolat.jpg"
              alt="Coupe au chocolat et à la fraise, nappée de sauce"
              width={2400}
              height={3600}
              className="aspect-[4/5] lg:aspect-[4/3] lg:object-[50%_65%]"
            />
          </div>
        </section>

        <section
          aria-label="En cuisine"
          className={`grid grid-cols-12 items-start gap-3 pt-28 md:gap-8 md:pt-36 ${GUTTER}`}
        >
          <div className="col-span-7">
            <Photo
              src="cuisine-dressage.jpg"
              alt="Un cuisinier dresse des assiettes"
              width={2400}
              height={3534}
              sizes="60vw"
              className="aspect-[3/4]"
            />
          </div>
          <div className="col-span-5 mt-20 md:col-span-4 md:col-start-9 md:mt-48">
            <Photo
              src="cuisine-passe.jpg"
              alt="Lampe en cuivre au-dessus du passe de la cuisine"
              width={2400}
              height={3600}
              sizes="40vw"
              className="aspect-[3/4] object-bottom"
            />
          </div>
        </section>

        <section
          id="infos"
          aria-labelledby="titre-infos"
          className={`scroll-mt-[-5rem] py-28 md:scroll-mt-[-9rem] md:py-48 ${GUTTER}`}
        >
          <h2 id="titre-infos" className={TITLE}>
            Venir
          </h2>
          <div className="mt-16 grid gap-16 md:mt-24 lg:grid-cols-3 lg:gap-8">
            <div>
              <h3 className="text-2xl font-extrabold">Horaires</h3>
              <p className="mt-6 text-2xl font-medium">{restaurant.openDays}</p>
              <dl className="mt-4 space-y-2 text-lg">
                {restaurant.services.map((service) => (
                  <div key={service.name} className="flex gap-4">
                    <dt className="w-14 font-extrabold">{service.name}</dt>
                    <dd className="tabular-nums">
                      arrivée de {service.from} à {service.to}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="text-muted-foreground mt-4 text-lg">
                {restaurant.closedDays}
              </p>
            </div>
            <div>
              <h3 className="text-2xl font-extrabold">Adresse</h3>
              <address className="mt-6 text-2xl font-medium not-italic">
                {restaurant.street}
                <br />
                {restaurant.city}
              </address>
              <a
                href={restaurant.mapHref}
                className="mt-4 inline-flex min-h-11 items-center text-lg font-medium underline underline-offset-4"
              >
                Itinéraire
              </a>
            </div>
            <div>
              <h3 className="text-2xl font-extrabold">Téléphone</h3>
              <a
                href={restaurant.phoneHref}
                className="mt-6 inline-block text-[clamp(2rem,3.4vw,3rem)] font-black tracking-[-0.03em] whitespace-nowrap tabular-nums underline-offset-8 hover:underline"
              >
                {restaurant.phone}
              </a>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="titre-reserver"
          className={`on-blue bg-primary text-primary-foreground py-24 md:py-40 ${GUTTER}`}
        >
          <h2 id="titre-reserver" className={`max-w-[11ch] ${TITLE}`}>
            Votre table vous attend
          </h2>
          <p className="mt-8 max-w-[40ch] text-xl">
            Réservation possible jusqu’à 60 jours à l’avance.
          </p>
          <Link
            id={FINAL_RESERVE_ID}
            href="/reserver"
            className="text-primary mt-8 inline-flex min-h-16 items-center bg-white px-10 text-xl font-extrabold transition-colors hover:bg-[oklch(0.94_0.03_264)] focus-visible:outline-white md:mt-12"
          >
            {RESERVE_LABEL}
          </Link>
          <p className="mt-4 md:hidden">
            <a
              href={restaurant.phoneHref}
              className="inline-flex min-h-11 items-center font-medium underline underline-offset-4 focus-visible:outline-white"
            >
              Appeler le {restaurant.phone}
            </a>
          </p>
        </section>
      </main>

      <footer
        className={`flex flex-col gap-3 py-12 md:flex-row md:justify-between ${GUTTER}`}
      >
        <p>
          <strong className="font-extrabold">{restaurant.name}</strong>,{" "}
          {restaurant.street}, {restaurant.city}
        </p>
        <p className="text-muted-foreground">Photos d’illustration.</p>
      </footer>
    </div>
  );
}
