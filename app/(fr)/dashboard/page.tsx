import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { isDay, today } from "@/lib/dates";
import { listReservations } from "@/lib/reservations";
import { getCurrentService } from "@/lib/service";
import { listSlots } from "@/lib/slots";
import { ServiceBoard } from "./service-board";
import { TeamHeader } from "./team-header";

export const metadata: Metadata = { title: "Service du jour | Chez Lina" };

type DashboardPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function DashboardPage({
  searchParams,
}: DashboardPageProps) {
  await requireSession();

  const { date = today(), service } = await searchParams;
  if (!isDay(date)) redirect("/dashboard");

  const [slots, reservations] = await Promise.all([
    listSlots(),
    listReservations(date),
  ]);

  return (
    <>
      <TeamHeader />
      <ServiceBoard
        key={date}
        date={date}
        isToday={date === today()}
        initialService={
          service === "lunch" || service === "dinner"
            ? service
            : getCurrentService()
        }
        initialSlots={slots}
        initialReservations={reservations}
      />
    </>
  );
}
