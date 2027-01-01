import {
  buildPrivateHireMetadata,
  PrivateHirePage,
} from "@/components/privatiser/private-hire-page";

export const metadata = buildPrivateHireMetadata("fr");

export default function FrenchPrivateHirePage() {
  return <PrivateHirePage lang="fr" />;
}
