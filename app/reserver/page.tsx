import type { Metadata } from "next";
import { connection } from "next/server";
import ClientHeader from "@/components/ClientHeader";
import { GUTTER } from "@/components/styles";
import { todayInParis } from "@/lib/reservations/dates";
import ReservationForm from "./ReservationForm";

export const metadata: Metadata = {
  title: "Réserver une table, Chez Lina",
};

export default async function ReservePage() {
  // "Today" is that of the request, never that of the build.
  await connection();

  return (
    <>
      <ClientHeader />
      <main className={`pt-10 pb-28 md:pt-20 md:pb-48 ${GUTTER}`}>
        <ReservationForm today={todayInParis()} />
      </main>
    </>
  );
}
