import {
  buildPrivateHireMetadata,
  PrivateHirePage,
} from "@/components/privatiser/private-hire-page";

export const metadata = buildPrivateHireMetadata("en");

export default function EnglishPrivateHirePage() {
  return <PrivateHirePage lang="en" />;
}
