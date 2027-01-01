import { LANG_HEADER, type Lang } from "./i18n";
import { API_TEXTS } from "./texts/api";

export type ApiFailure = {
  ok: false;
  error: string;
  /** The message of each invalid field, by name. */
  fields: Record<string, string>;
};

export type ApiResult<T> = { ok: true; data: T } | ApiFailure;

// A read that takes longer is given up: the page says the network failed.
const READ_TIMEOUT_MS = 8000;

function failure(
  error: string,
  fields: Record<string, string> = {},
): ApiFailure {
  return { ok: false, error, fields };
}

/**
 * Calls the API from a page, which gives its language when it is not French.
 * An expired session leads to /login.
 */
export async function callApi<T>(
  url: string,
  {
    method = "GET",
    body,
    lang = "fr",
  }: { method?: string; body?: unknown; lang?: Lang } = {},
): Promise<ApiResult<T>> {
  const headers = {
    ...(body !== undefined && { "Content-Type": "application/json" }),
    ...(lang !== "fr" && { [LANG_HEADER]: lang }),
  };
  try {
    const response = await fetch(url, {
      method,
      ...(Object.keys(headers).length > 0 && { headers }),
      ...(body !== undefined && { body: JSON.stringify(body) }),
      // A write is never cut short: it may already have been saved.
      ...(method === "GET" && { signal: AbortSignal.timeout(READ_TIMEOUT_MS) }),
    });
    if (response.status === 401) {
      window.location.replace("/login");
      // Only the team has a session: this message stays in French.
      return failure("Votre session a expiré. Reconnectez-vous.");
    }
    const payload = await response.json().catch(() => null);
    if (response.ok) return { ok: true, data: payload as T };
    return failure(
      payload?.error ?? API_TEXTS[lang].unknownError,
      payload?.fields,
    );
  } catch {
    return failure(API_TEXTS[lang].noConnection);
  }
}
