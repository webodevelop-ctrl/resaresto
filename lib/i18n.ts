export const LANGS = ["fr", "en"] as const;
export type Lang = (typeof LANGS)[number];

/** Sent by our pages: Accept-Language is the browser's language, not theirs. */
export const LANG_HEADER = "X-Lang";

/** The language of the page that calls the API. French unless it says so. */
export function readLang(request: Request): Lang {
  return request.headers.get(LANG_HEADER) === "en" ? "en" : "fr";
}

/** The address of a public page in a language: "/reserver", "/en/reserver". */
export function localizePath(lang: Lang, path: string): string {
  if (lang === "fr") return path;
  return path === "/" ? `/${lang}` : `/${lang}${path}`;
}

/** For the metadata of a translated page: tells search engines about both. */
export function listAlternates(path: string) {
  return {
    languages: {
      fr: localizePath("fr", path),
      en: localizePath("en", path),
      "x-default": localizePath("fr", path),
    },
  };
}

// The first segment of the French pages an English address may lead to.
const FRENCH_FALLBACKS = [
  "login",
  "dashboard",
  "reserver",
  "privatiser",
  "reservation",
];

/** Whether "/en/<segment>/…" exists, in English or else in French. */
export function isKnownEnglishPath(segment: string): boolean {
  return FRENCH_FALLBACKS.includes(segment);
}

/**
 * Where an English address without a page of its own leads: the French page,
 * with the same query.
 */
export function buildFrenchFallback(
  segments: string[],
  params: Record<string, string | string[] | undefined>,
): string {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(params)) {
    for (const item of [value ?? []].flat()) query.append(name, item);
  }
  // An empty segment would make "//host", which leads to another site.
  const path = `/${segments.filter(Boolean).join("/")}`;
  return query.size > 0 ? `${path}?${query}` : path;
}
