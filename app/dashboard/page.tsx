import type { Metadata } from "next";
import { requireSession } from "@/lib/auth";
import { LogoutButton } from "./logout-button";

export const metadata: Metadata = { title: "Service du jour | Chez Lina" };

export default async function DashboardPage() {
  await requireSession();

  return (
    <main className="mx-auto flex max-w-5xl items-center justify-between gap-4 p-4">
      <h1 className="text-2xl font-semibold">Service du jour</h1>
      <LogoutButton />
    </main>
  );
}
