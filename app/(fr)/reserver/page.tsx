import {
  buildReserverMetadata,
  ReserverPage,
  type ReserverSearchParams,
} from "@/components/reserver/reserver-page";

export const metadata = buildReserverMetadata("fr");

export default function FrenchReserverPage({
  searchParams,
}: {
  searchParams: ReserverSearchParams;
}) {
  return <ReserverPage lang="fr" searchParams={searchParams} />;
}
