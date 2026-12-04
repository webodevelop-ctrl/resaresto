export type ApiResult<T> =
  | { ok: true; data: T }
  /** `status` is 0 when the server could not be reached. */
  | { ok: false; status: number; error: string };

const TIMEOUT_MS = 8000;

export const OFFLINE_ERROR =
  "Le serveur ne répond pas. Vérifiez la connexion, puis réessayez.";

/** Calls the JSON API. A lost session sends the browser back to /login. */
export async function api<T = unknown>(
  url: string,
  { method = "GET", body }: { method?: string; body?: unknown } = {},
): Promise<ApiResult<T>> {
  let response: Response;
  let data: unknown = null;
  try {
    response = await fetch(url, {
      method,
      cache: "no-store",
      headers:
        body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (response.status !== 204) data = await response.json();
  } catch {
    return { ok: false, status: 0, error: OFFLINE_ERROR };
  }
  if (response.ok) return { ok: true, data: data as T };

  // On /login a 401 only means wrong credentials.
  if (response.status === 401 && window.location.pathname !== "/login") {
    // A full load, so that nothing of the staff screens stays in memory.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/login");
  }
  const error = (data as { error?: unknown } | null)?.error;
  return {
    ok: false,
    status: response.status,
    error: typeof error === "string" ? error : OFFLINE_ERROR,
  };
}
