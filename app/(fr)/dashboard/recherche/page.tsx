import type { Metadata } from "next";
import { requireSession } from "@/lib/auth";
import { TeamHeader } from "../team-header";
import { CustomerSearch } from "./customer-search";

export const metadata: Metadata = { title: "Clients | Chez Lina" };

export default async function CustomerSearchPage() {
  await requireSession();

  return (
    <>
      <TeamHeader />
      <CustomerSearch />
    </>
  );
}
