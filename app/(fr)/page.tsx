import { buildHomeMetadata, HomePage } from "@/components/home/home-page";

export const metadata = buildHomeMetadata("fr");

export default function FrenchHomePage() {
  return <HomePage lang="fr" />;
}
