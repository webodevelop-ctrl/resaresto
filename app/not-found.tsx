import type { Metadata } from "next";
import Link from "next/link";
import { restaurant } from "@/lib/restaurant";

export const metadata: Metadata = {
  title: "Page introuvable, Chez Lina",
};

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-start justify-center px-5 py-24 sm:px-8 lg:px-12">
      <p className="text-xl font-black tracking-[-0.03em]">{restaurant.name}</p>
      <h1 className="mt-10 max-w-[11ch] text-[clamp(3rem,9vw,7.5rem)] leading-[0.92] font-black tracking-[-0.04em]">
        Page introuvable
      </h1>
      <p className="mt-8 max-w-[44ch] text-xl leading-relaxed">
        Cette page n’existe pas ou n’est pas encore ouverte. Pour réserver,
        appelez-nous.
      </p>
      <a
        href={restaurant.phoneHref}
        className="mt-6 inline-flex min-h-11 items-center text-[clamp(2rem,3.4vw,3rem)] font-black tracking-[-0.03em] whitespace-nowrap tabular-nums underline-offset-8 hover:underline"
      >
        {restaurant.phone}
      </a>
      <Link
        href="/"
        className="bg-primary text-primary-foreground mt-10 inline-flex min-h-14 items-center px-9 text-lg font-extrabold transition-colors hover:bg-[oklch(0.4_0.23_264)]"
      >
        Retour à l’accueil
      </Link>
    </main>
  );
}
