import type { Metadata } from "next";
import "./globals.css";
import { Mona_Sans } from "next/font/google";
import { cn } from "@/lib/utils";

const monaSans = Mona_Sans({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-mona-sans",
});

export const metadata: Metadata = {
  // Shared links need absolute URLs. The domain is chosen at launch.
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  title: "Chez Lina",
  description:
    "Chez Lina, bistrot de quartier à Paris. Réservez votre table en ligne, du mardi au samedi, midi et soir.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="fr"
      data-scroll-behavior="smooth"
      className={cn("font-sans", monaSans.variable)}
    >
      <body>{children}</body>
    </html>
  );
}
