/**
 * Reads a JSON body, or null. Requiring the JSON content type keeps another
 * site's HTML form from posting here (CSRF).
 */
export async function readJson(request: Request): Promise<unknown> {
  const type = request.headers.get("content-type")?.split(";")[0].trim();
  if (type?.toLowerCase() !== "application/json") return null;
  return request.json().catch(() => null);
}

export const failure = (status: number, error: string) =>
  Response.json({ error }, { status });
