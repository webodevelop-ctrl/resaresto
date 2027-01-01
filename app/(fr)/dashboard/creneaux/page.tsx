import type { Metadata } from "next";
import { requireSession } from "@/lib/auth";
import { listSlots } from "@/lib/slots";
import { TeamHeader } from "../team-header";
import { CapacityEditor } from "./capacity-editor";

export const metadata: Metadata = { title: "Créneaux | Chez Lina" };

export default async function SlotsPage() {
  await requireSession();

  return (
    <>
      <TeamHeader />
      <CapacityEditor initialSlots={await listSlots()} />
    </>
  );
}
