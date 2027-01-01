import type { Metadata } from "next";
import Image from "next/image";
import { SiteFooter } from "@/components/home/site-footer";
import { SiteHeader } from "@/components/home/site-header";
import { RESTAURANT_PHONE_HREF } from "@/lib/booking";
import { type Lang, listAlternates, localizePath } from "@/lib/i18n";
import { PRIVATE_HIRE_TEXTS } from "@/lib/texts/privatiser";

export function buildPrivateHireMetadata(lang: Lang): Metadata {
  const { title, description } = PRIVATE_HIRE_TEXTS[lang];
  return { title, description, alternates: listAlternates("/privatiser") };
}

export function PrivateHirePage({ lang }: { lang: Lang }) {
  const texts = PRIVATE_HIRE_TEXTS[lang];

  return (
    <>
      <SiteHeader
        lang={lang}
        translatedPath="/privatiser"
        home={localizePath(lang, "/")}
        solid
        bookingHref={localizePath(lang, "/reserver")}
        ctaFromStart
      />
      <main className="pt-18">
        <section className="px-4 pt-16 pb-12 md:px-10 md:pt-22 md:pb-18">
          <h1 className="text-[15vw] display md:text-[min(11vw,9.5rem)]">
            <span className="block">{texts.heading[0]} </span>
            <span className="block">{texts.heading[1]}</span>
          </h1>
          <div className="mt-10 md:mt-14 md:grid md:grid-cols-2 md:gap-10">
            <p className="max-w-[28ch] text-xl leading-[1.45] md:col-start-2 md:text-2xl md:leading-[1.45]">
              {texts.intro}
            </p>
          </div>
        </section>

        <div className="reveal-photo relative aspect-4/5 overflow-hidden md:aspect-36/19">
          <Image
            src="/photos/salle-banquette.jpg"
            alt={texts.photo}
            fill
            preload
            sizes="(min-width: 768px) 100vw, 120vw"
            className="object-cover object-[22%_100%] md:object-[50%_68%]"
          />
        </div>

        <section
          aria-label={texts.factsLabel}
          className="px-4 py-20 md:px-10 md:py-28"
        >
          <ol className="grid gap-12 md:grid-cols-3 md:gap-10">
            {texts.facts.map(([first, second], index) => (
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
            <span className="block">{texts.contactTitle[0]} </span>
            <span className="block">{texts.contactTitle[1]}</span>
          </h2>
          <a
            href={RESTAURANT_PHONE_HREF}
            className="mt-12 flex h-18 items-center justify-center bg-white px-10 text-xl font-semibold text-primary hover:bg-[color-mix(in_oklch,white,var(--primary)_12%)] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-white md:mt-14 md:inline-flex"
          >
            {texts.call}
          </a>
        </section>
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
