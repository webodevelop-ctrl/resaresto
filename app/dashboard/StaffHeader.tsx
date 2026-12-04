"use client";

import { LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import ErrorMessage from "@/components/ErrorMessage";
import { GUTTER } from "@/components/styles";
import { api } from "@/lib/dashboard/api";

const PAGES = [
  { href: "/dashboard", label: "Service" },
  { href: "/dashboard/creneaux", label: "Créneaux" },
];

export default function StaffHeader() {
  const pathname = usePathname();
  const [error, setError] = useState<string | null>(null);

  async function signOut() {
    setError(null);
    const result = await api("/api/auth", { method: "DELETE" });
    // A full load, so that nothing of the staff screens stays in memory.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    if (result.ok) window.location.assign("/login");
    else setError(result.error);
  }

  return (
    <header className={`mx-auto max-w-6xl pt-2 ${GUTTER}`}>
      <div className="flex flex-wrap items-center gap-x-9">
        <p className="mr-auto text-xl font-black tracking-[-0.03em] sm:mr-0">
          Chez Lina
        </p>
        <nav
          aria-label="Espace personnel"
          className="order-last flex w-full gap-6 sm:order-none sm:mr-auto sm:w-auto"
        >
          {PAGES.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className="inline-flex min-h-12 items-center font-medium underline-offset-8 hover:underline aria-[current=page]:font-extrabold aria-[current=page]:underline aria-[current=page]:decoration-2"
            >
              {label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          onClick={signOut}
          className="inline-flex min-h-12 items-center gap-2 font-medium underline-offset-4 hover:underline"
        >
          <LogOut aria-hidden="true" className="size-4" />
          Se déconnecter
        </button>
      </div>
      <ErrorMessage message={error} />
    </header>
  );
}
