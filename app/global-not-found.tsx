import type { Metadata } from "next";
import { NotFoundPage } from "@/components/not-found-page";
import { buildSiteMetadata, RootDocument } from "@/components/root-document";
import { NOT_FOUND_TEXTS } from "@/lib/texts/not-found";

export const metadata: Metadata = {
  ...buildSiteMetadata("fr"),
  title: NOT_FOUND_TEXTS.fr.title,
};

/**
 * Any unknown address, except under /en (see app/(en)/en/[...path]). It has no
 * layout: it renders the whole document.
 */
export default function GlobalNotFound() {
  return (
    <RootDocument lang="fr">
      <NotFoundPage lang="fr" />
    </RootDocument>
  );
}
