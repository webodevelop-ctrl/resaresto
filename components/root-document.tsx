import type { Metadata } from "next";
import "@/app/globals.css";
import { Mona_Sans } from "next/font/google";
import type { Lang } from "@/lib/i18n";
import { SITE_TEXTS } from "@/lib/texts/site";
import { cn } from "@/lib/utils";

const monaSans = Mona_Sans({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-mona-sans",
});

/** The photo shown with a shared link. */
export function buildShareImage(lang: Lang) {
  return {
    url: "/opengraph-image.jpg",
    width: 1200,
    height: 630,
    alt: SITE_TEXTS[lang].shareImageAlt,
  };
}

/** What a page inherits when it does not set its own metadata. */
export function buildSiteMetadata(lang: Lang): Metadata {
  return {
    // Shared links need absolute URLs. The domain is chosen at launch.
    metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
    title: "Chez Lina",
    description: SITE_TEXTS[lang].description,
    openGraph: { images: buildShareImage(lang) },
  };
}

/** The document of every page. Each language has its own root layout. */
export function RootDocument({
  lang,
  children,
}: {
  lang: Lang;
  children: React.ReactNode;
}) {
  return (
    <html
      lang={lang}
      data-scroll-behavior="smooth"
      className={cn("font-sans", monaSans.variable)}
    >
      <body>{children}</body>
    </html>
  );
}
