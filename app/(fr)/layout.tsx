import { buildSiteMetadata, RootDocument } from "@/components/root-document";

export const metadata = buildSiteMetadata("fr");

export default function FrenchLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <RootDocument lang="fr">{children}</RootDocument>;
}
