import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { NotFoundPage } from "@/components/not-found-page";
import { buildFrenchFallback, isKnownEnglishPath } from "@/lib/i18n";
import { NOT_FOUND_TEXTS } from "@/lib/texts/not-found";

export const metadata: Metadata = { title: NOT_FOUND_TEXTS.en.title };

/**
 * An English address without a page of its own. A page not translated yet leads
 * to the French one; a page added under app/(en)/en/ takes over by itself.
 * Any other address is the English 404 page: proxy.ts sets its status, because
 * notFound() would send a document that is empty without JavaScript.
 */
export default async function UnmatchedEnglishPage({
  params,
  searchParams,
}: {
  params: Promise<{ path: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { path } = await params;
  if (isKnownEnglishPath(path[0])) {
    redirect(buildFrenchFallback(path, await searchParams));
  }
  return <NotFoundPage lang="en" />;
}
