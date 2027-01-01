"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { AddColleagueDialog } from "./add-colleague-dialog";
import { LogoutButton } from "./logout-button";

const PAGES = [
  { href: "/dashboard", label: "Service" },
  { href: "/dashboard/creneaux", label: "Créneaux" },
  { href: "/dashboard/recherche", label: "Clients" },
];

const ITEM_CLASSES =
  "flex min-h-12 cursor-pointer items-center text-left text-xl font-medium whitespace-nowrap underline-offset-6 focus-mark hover:underline md:min-h-11 md:text-lg";

export function TeamHeader() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  return (
    <header className="sticky top-0 z-20 bg-background">
      <div className="flex flex-wrap items-center justify-between px-4 md:h-18 md:flex-nowrap md:gap-5 md:px-10 lg:gap-8">
        <Link
          href="/dashboard"
          className="text-2xl font-extrabold tracking-tight [font-stretch:112%] focus-mark md:text-3xl"
        >
          Chez Lina
        </Link>
        <button
          type="button"
          aria-expanded={isMenuOpen}
          aria-controls="team-menu"
          onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
          className="-mr-2 h-15 cursor-pointer px-2 font-medium focus-mark focus-visible:-outline-offset-4 md:hidden"
        >
          {isMenuOpen ? "Fermer" : "Menu"}
        </button>
        <nav
          id="team-menu"
          aria-label="Navigation de l'équipe"
          className={cn(
            "w-full flex-col border-b pb-4 md:flex md:flex-1 md:flex-row md:items-center md:gap-5 md:border-0 md:pb-0 lg:gap-8",
            isMenuOpen ? "flex" : "hidden",
          )}
        >
          {PAGES.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              onClick={() => setIsMenuOpen(false)}
              className={cn(
                ITEM_CLASSES,
                "aria-[current=page]:underline aria-[current=page]:decoration-2",
              )}
            >
              {label}
            </Link>
          ))}
          <button
            type="button"
            onClick={() => setIsAdding(true)}
            className={cn(ITEM_CLASSES, "md:ml-auto")}
          >
            Ajouter un collègue
          </button>
          <div className="mt-3 md:mt-0">
            <LogoutButton />
          </div>
        </nav>
      </div>
      {isAdding && <AddColleagueDialog onClose={() => setIsAdding(false)} />}
    </header>
  );
}
