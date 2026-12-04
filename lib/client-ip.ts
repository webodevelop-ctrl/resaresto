/**
 * The last address of X-Forwarded-For: the one written by the reverse proxy in
 * front of the site. Without such a proxy the client chooses this header, so
 * production needs one.
 */
export const clientIp = (request: Request): string =>
  request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ||
  "unknown";
