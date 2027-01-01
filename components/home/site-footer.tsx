import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { SITE_TEXTS } from "@/lib/texts/site";

export function SiteFooter({ lang = "fr" }: { lang?: Lang }) {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-x-10 gap-y-3 bg-foreground px-4 pt-10 pb-24 text-background md:px-10 md:pb-10">
      <p className="text-xl font-extrabold tracking-tight [font-stretch:112%]">
        Chez Lina
      </p>
      <Link
        href="/login"
        className="py-2 underline-offset-4 focus-mark hover:underline"
      >
        {SITE_TEXTS[lang].team}
      </Link>
    </footer>
  );
}
