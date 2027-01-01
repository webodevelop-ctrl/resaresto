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

/** Calls the API from a team page. An expired session leads to /login. */
export async function callApi<T>(
  url: string,
  { method = "GET", body }: { method?: string; body?: unknown } = {},
): Promise<ApiResult<T>> {
  try {
    const response = await fetch(url, {
      method,
      ...(body !== undefined && {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
      // A write is never cut short: it may already have been saved.
      ...(method === "GET" && { signal: AbortSignal.timeout(READ_TIMEOUT_MS) }),
    });
    if (response.status === 401) {
      window.location.replace("/login");
      return failure("Votre session a expiré. Reconnectez-vous.");
    }
    const payload = await response.json().catch(() => null);
    if (response.ok) return { ok: true, data: payload as T };
    return failure(
      payload?.error ?? "Une erreur est survenue. Réessayez.",
      payload?.fields,
    );
  } catch {
    return failure("Connexion impossible. Vérifiez le réseau et réessayez.");
  }
}
