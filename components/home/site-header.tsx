"use client";

import { useEffect, useState } from "react";
import { BOOKING_HREF } from "@/lib/booking";
import { type Lang, localizePath } from "@/lib/i18n";
import { SITE_TEXTS } from "@/lib/texts/site";
import { cn } from "@/lib/utils";

const CTA_CLASSES =
  "items-center justify-center font-semibold focus-visible:outline-3 focus-visible:-outline-offset-6";
const CTA_BLUE =
  "bg-primary text-primary-foreground hover:bg-[color-mix(in_oklch,var(--primary),black_15%)] focus-visible:outline-white";
const CTA_WHITE =
  "bg-white text-primary hover:bg-[color-mix(in_oklch,white,var(--primary)_12%)] focus-visible:outline-primary";

/**
 * The header, and "Réserver une table" whenever no other booking action
 * ([data-booking]) is on screen: in the header, or at the bottom on a phone.
 * The phone button turns white over a blue area ([data-on-blue]).
 *
 * Away from the home page, `home` is its address: the links lead back to it.
 * `solid` is for a page without an opening photo: white from the start.
 * `bookingHref` is where "Réserver une table" leads.
 * `ctaFromStart` is for a page with no booking action of its own: without it,
 * "Réserver une table" would never appear there.
 * `translatedPath` is the French address of a page that exists in both
 * languages: it shows the link to the other one.
 */
export function SiteHeader({
  home = "",
  solid = false,
  bookingHref = BOOKING_HREF,
  ctaFromStart = false,
  lang = "fr",
  translatedPath,
}: {
  home?: string;
  solid?: boolean;
  bookingHref?: string;
  ctaFromStart?: boolean;
  lang?: Lang;
  translatedPath?: string;
}) {
  const texts = SITE_TEXTS[lang];
  const otherLang = lang === "fr" ? "en" : "fr";
  const [atTop, setAtTop] = useState(true);
  const [showCta, setShowCta] = useState(ctaFromStart);
  const [onBlue, setOnBlue] = useState(false);

  useEffect(() => {
    const top = document.querySelector("[data-top]");
    const actions = document.querySelectorAll("[data-booking]");
    const blue = document.querySelector("[data-on-blue]");
    const visible = new Set<Element>();

    const topObserver = new IntersectionObserver(([entry]) =>
      setAtTop(entry.isIntersecting),
    );
    // An action does not count once its button (72px) slides behind the header
    // (72px), nor while it is behind the sticky button (64px).
    const actionObserver = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) visible.add(target);
          else visible.delete(target);
        }
        setShowCta(visible.size === 0);
      },
      { rootMargin: "-144px 0px -64px 0px" },
    );

    // Only the bottom of the screen counts: that is where the button sits.
    const blueObserver = new IntersectionObserver(
      ([entry]) => setOnBlue(entry.isIntersecting),
      { rootMargin: "-95% 0px 0px 0px" },
    );

    if (top) topObserver.observe(top);
    if (blue) blueObserver.observe(blue);
    actions.forEach((action) => actionObserver.observe(action));
    return () => {
      topObserver.disconnect();
      actionObserver.disconnect();
      blueObserver.disconnect();
    };
  }, []);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-20 flex h-18 items-center gap-4 px-4 transition-colors duration-300 md:gap-8 md:px-10",
          atTop && !solid ? "text-white" : "bg-background text-foreground",
        )}
      >
        <a
          href={home || "#top"}
          className="mr-auto text-2xl font-extrabold tracking-tight [font-stretch:112%] focus-mark md:mr-4 md:text-3xl"
        >
          Chez Lina
        </a>
        <nav
          aria-label={texts.navigation}
          className="flex gap-4 text-sm font-medium whitespace-nowrap min-[390px]:text-base md:gap-8 md:text-lg"
        >
          <a
            href={`${home}#carte`}
            className="py-2 underline-offset-6 focus-mark hover:underline"
          >
            {texts.menu}
          </a>
          <a
            href={`${home}#infos`}
            className="py-2 underline-offset-6 focus-mark hover:underline"
          >
            {texts.findUs}
          </a>
          {translatedPath && (
            <a
              href={localizePath(otherLang, translatedPath)}
              lang={otherLang}
              hrefLang={otherLang}
              aria-label={otherLang === "en" ? "English" : "Français"}
              className="py-2 underline-offset-6 focus-mark hover:underline"
            >
              {otherLang.toUpperCase()}
            </a>
          )}
        </nav>
        <a
          href={bookingHref}
          className={cn(
            CTA_CLASSES,
            CTA_BLUE,
            "-mr-10 ml-auto hidden h-18 px-8 text-lg transition-colors md:flex",
            !showCta && "md:hidden",
          )}
        >
          {texts.book}
        </a>
      </header>
      <a
        href={bookingHref}
        className={cn(
          CTA_CLASSES,
          onBlue ? CTA_WHITE : CTA_BLUE,
          "fixed inset-x-0 bottom-0 z-20 flex min-h-16 pb-[env(safe-area-inset-bottom)] text-lg transition-[background-color,color,translate,visibility] duration-300 md:hidden",
          !showCta && "invisible translate-y-full",
        )}
      >
        {texts.book}
      </a>
    </>
  );
}
