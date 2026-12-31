import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Connexion | Chez Lina" };

export default async function LoginPage() {
  if (await getSession()) redirect("/dashboard");

  return (
    <div className="grid min-h-svh grid-rows-[30svh_1fr] md:grid-cols-2 md:grid-rows-1">
      <header className="relative">
        <Image
          src="/photos/cuisine-dressage.jpg"
          alt="En cuisine, une main tient une casserole au-dessus des assiettes."
          fill
          preload
          sizes="(min-width: 768px) max(50vw, 150svh), 100vw"
          className="object-cover object-[30%_60%]"
        />
        <div className="absolute inset-0 bg-black/35" />
        <Link
          href="/"
          className="absolute top-4 left-4 text-2xl font-extrabold tracking-tight text-white [font-stretch:112%] focus-mark md:top-5 md:left-10 md:text-3xl"
        >
          Chez Lina
        </Link>
      </header>
      <main className="flex flex-col px-4 py-8 md:justify-center md:px-10">
        <div className="w-full max-w-md md:mx-auto">
          <h1 className="text-4xl display md:text-5xl">Espace équipe</h1>
          <p className="mt-3 mb-8 text-lg text-muted-foreground">
            Connectez-vous pour suivre le service.
          </p>
          <LoginForm />
        </div>
      </main>
    </div>
  );
}
