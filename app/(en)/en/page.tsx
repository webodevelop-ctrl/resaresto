import { buildHomeMetadata, HomePage } from "@/components/home/home-page";

export const metadata = buildHomeMetadata("en");

export default function EnglishHomePage() {
  return <HomePage lang="en" />;
}
