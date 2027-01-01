import { buildSiteMetadata, RootDocument } from "@/components/root-document";

export const metadata = buildSiteMetadata("en");

export default function EnglishLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <RootDocument lang="en">{children}</RootDocument>;
}
