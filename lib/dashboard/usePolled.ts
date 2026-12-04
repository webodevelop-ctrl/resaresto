import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "./api";

// With the request itself, changes show well within the 10 seconds of SPEC.md.
const INTERVAL_MS = 5000;

/**
 * Reads `url` now, then again and again. `data` stays on screen when a later
 * read fails, and is never the data of another url.
 */
export function usePolled<T>(url: string) {
  const [state, setState] = useState<{
    url: string;
    data: T | null;
    error: string | null;
  }>({ url, data: null, error: null });
  const latest = useRef(0);

  const refresh = useCallback(async () => {
    const id = ++latest.current;
    const result = await api<T>(url);
    // A slower, older answer must not overwrite a newer one.
    if (id !== latest.current) return;
    setState((previous) =>
      result.ok
        ? { url, data: result.data, error: null }
        : {
            url,
            data: previous.url === url ? previous.data : null,
            error: result.error,
          },
    );
  }, [url]);

  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    const loop = async () => {
      await refresh();
      if (!stopped) timer = setTimeout(loop, INTERVAL_MS);
    };
    void loop();

    const now = () => void refresh();
    // A phone coming out of a pocket should not wait for the next tick.
    document.addEventListener("visibilitychange", now);
    window.addEventListener("online", now);
    window.addEventListener("offline", now);
    return () => {
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", now);
      window.removeEventListener("online", now);
      window.removeEventListener("offline", now);
    };
  }, [refresh]);

  const current = state.url === url;
  return {
    data: current ? state.data : null,
    error: current ? state.error : null,
    refresh,
  };
}
