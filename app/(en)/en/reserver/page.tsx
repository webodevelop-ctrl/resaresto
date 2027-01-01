import {
  buildReserverMetadata,
  ReserverPage,
  type ReserverSearchParams,
} from "@/components/reserver/reserver-page";

export const metadata = buildReserverMetadata("en");

export default function EnglishReserverPage({
  searchParams,
}: {
  searchParams: ReserverSearchParams;
}) {
  return <ReserverPage lang="en" searchParams={searchParams} />;
}
