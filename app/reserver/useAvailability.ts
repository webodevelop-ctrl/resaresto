import { useEffect, useState } from "react";
import { api } from "@/lib/dashboard/api";

export type SlotChoice = { time: string; available: boolean };

type State = {
  url: string;
  slots: SlotChoice[] | null;
  error: string | null;
};

/**
 * Reads the slots of `date` (null: nothing to read). They stay on screen while
 * `reload` reads them again, and are never those of another date or size.
 */
export function useAvailability(date: string | null, partySize: number) {
  const url = date
    ? `/api/availability?date=${date}&partySize=${partySize}`
    : "";
  const [state, setState] = useState<State>({
    url: "",
    slots: null,
    error: null,
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!url) return;
    // A slower, older answer must not overwrite a newer one.
    let stale = false;
    void api<{ slots: SlotChoice[] }>(url).then((result) => {
      if (stale) return;
      setState(
        result.ok
          ? { url, slots: result.data.slots, error: null }
          : { url, slots: null, error: result.error },
      );
    });
    return () => {
      stale = true;
    };
  }, [url, attempt]);

  const current = state.url === url;
  return {
    slots: current ? state.slots : null,
    error: current ? state.error : null,
    reload: () => setAttempt((count) => count + 1),
  };
}
