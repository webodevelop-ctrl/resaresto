import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const schibsted = localFont({
  src: "./fonts/schibsted-grotesk-latin.woff2",
  weight: "400 900",
  variable: "--font-schibsted",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Chez Lina, bistrot à Paris",
  description: "Bistrot à Paris, réservation en ligne.",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="fr"
      data-scroll-behavior="smooth"
      className={schibsted.variable}
    >
      <body>{children}</body>
    </html>
  );
}
