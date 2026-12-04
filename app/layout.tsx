import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chez Lina",
  description: "Bistrot à Paris, réservation en ligne.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
