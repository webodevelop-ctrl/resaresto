import { redirect } from "next/navigation";
import { buildFrenchFallback } from "@/lib/i18n";

/**
 * A page not translated yet: leads to the French one. A page added under
 * app/(en)/en/ takes over by itself.
 */
export default async function UntranslatedPage({
  params,
  searchParams,
}: {
  params: Promise<{ path: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  redirect(buildFrenchFallback((await params).path, await searchParams));
}
