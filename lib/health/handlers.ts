type Dependencies = {
  pingDatabase: () => Promise<unknown>;
  timeoutMs?: number;
};

export function createHealthHandlers({
  pingDatabase,
  timeoutMs = 3000,
}: Dependencies) {
  return {
    /** Public. 200 when the app and its database answer, 503 otherwise. */
    async GET(): Promise<Response> {
      let timer: ReturnType<typeof setTimeout> | undefined;
      // A database that never answers must not leave the check hanging.
      const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("timeout")), timeoutMs);
      });

      let healthy = true;
      try {
        await Promise.race([pingDatabase(), timeout]);
      } catch (error) {
        healthy = false;
        // Logged only: the public response must not describe the database.
        console.error("Health check failed:", error);
      } finally {
        clearTimeout(timer);
      }

      return Response.json(
        { status: healthy ? "ok" : "error" },
        {
          status: healthy ? 200 : 503,
          headers: { "Cache-Control": "no-store" },
        },
      );
    },
  };
}
