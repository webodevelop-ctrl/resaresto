/**
 * Sliding window kept in memory: it holds for a single server process, and
 * starts again from zero when that process restarts.
 */
export function createRateLimiter({
  max,
  windowMs,
  now = Date.now,
}: {
  max: number;
  windowMs: number;
  now?: () => number;
}) {
  const hits = new Map<string, number[]>();
  let nextSweep = 0;
  const recent = (key: string, time: number) =>
    (hits.get(key) ?? []).filter((hit) => time - hit < windowMs);

  return {
    /**
     * Takes one of the `max` places of this key, or returns null when none is
     * left. Calling the result gives the place back.
     */
    take(key: string): (() => void) | null {
      const time = now();
      // Forgets the keys that went quiet, so the map does not grow for ever.
      if (time >= nextSweep) {
        for (const other of hits.keys()) {
          if (!recent(other, time).length) hits.delete(other);
        }
        nextSweep = time + windowMs;
      }

      const kept = recent(key, time);
      if (kept.length >= max) return null;
      hits.set(key, [...kept, time]);

      return () => {
        const current = hits.get(key);
        const index = current?.indexOf(time) ?? -1;
        if (index >= 0) current!.splice(index, 1);
      };
    },
  };
}

export type RateLimiter = ReturnType<typeof createRateLimiter>;
