import type { pingDatabase } from "@/lib/health";

type Dependencies = { pingDatabase: typeof pingDatabase };

export const PING_TIMEOUT_MS = 3000;

/** Public: says whether the database answers, never why it does not. */
export function createGetHandler({ pingDatabase }: Dependencies) {
  return async function GET(): Promise<Response> {
    const headers = { "Cache-Control": "no-store" };
    let timer: NodeJS.Timeout | undefined;
    try {
      // The pool has no timeout: a silent database would block the answer.
      await Promise.race([
        pingDatabase(),
        new Promise<never>((_resolve, reject) => {
          timer = setTimeout(
            () => reject(new Error("no answer in time")),
            PING_TIMEOUT_MS,
          );
        }),
      ]);
      return Response.json({ status: "ok" }, { headers });
    } catch (error) {
      // A refused connection can have a code but an empty message.
      const { message, code } = error as NodeJS.ErrnoException;
      console.error("Health check failed:", message || code);
      return Response.json(
        { error: "Service indisponible." },
        { status: 503, headers },
      );
    } finally {
      clearTimeout(timer);
    }
  };
}
