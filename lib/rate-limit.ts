import type { NextRequest } from "next/server";

/**
 * At most `max` uses per key over a sliding window. Kept in the memory of the
 * process: a restart clears it, and two instances would count separately.
 */
export function createRateLimiter({
  max,
  windowMs,
}: {
  max: number;
  windowMs: number;
}) {
  // The key used last is at the end, so that the expired ones are in front.
  const uses = new Map<string, number[]>();

  function dropExpired(now: number) {
    for (const [key, times] of uses) {
      if (times[times.length - 1] > now - windowMs) return;
      uses.delete(key);
    }
  }

  return {
    /** Counts one use, or returns false when none is left. */
    take(key: string): boolean {
      const now = Date.now();
      dropExpired(now);
      const recent = (uses.get(key) ?? []).filter(
        (time) => time > now - windowMs,
      );
      if (recent.length >= max) return false;
      uses.delete(key);
      uses.set(key, [...recent, now]);
      return true;
    },

    /** Gives back the last use of the key: it should not have counted. */
    release(key: string): void {
      const times = uses.get(key);
      if (!times) return;
      if (times.length > 1) times.pop();
      else uses.delete(key);
    },
  };
}

/** What createRateLimiter returns: take a use, or give the last one back. */
export type RateLimiter = ReturnType<typeof createRateLimiter>;

/**
 * The last address of the header is the one added by our own proxy, or by Next
 * without a proxy. The previous ones come from the client, who can forge them.
 */
export function getClientIp(request: NextRequest): string {
  const addresses = request.headers.get("x-forwarded-for")?.split(",");
  return addresses?.at(-1)?.trim() || "unknown";
}
