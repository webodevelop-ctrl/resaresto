import type { Metadata } from "next";
import Link from "next/link";
import { GUTTER, LINK } from "@/components/styles";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Connexion, Chez Lina",
  robots: { index: false },
};

export default function LoginPage() {
  return (
    <div className={`flex min-h-svh flex-col ${GUTTER}`}>
      <header className="flex h-16 items-center md:h-20">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center text-xl font-black tracking-[-0.03em]"
        >
          Chez Lina
        </Link>
      </header>
      <main className="mx-auto w-full max-w-sm flex-1 pt-10 pb-16 md:pt-24">
        <h1 className="text-5xl font-black tracking-[-0.04em]">Connexion</h1>
        <p className="text-muted-foreground mt-3">Espace du personnel.</p>
        <LoginForm />
        <p className="mt-8">
          <Link href="/" className={LINK}>
            Retour au site
          </Link>
        </p>
      </main>
    </div>
  );
}
