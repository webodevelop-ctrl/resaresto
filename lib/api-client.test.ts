import { afterEach, describe, expect, it, vi } from "vitest";
import { callApi } from "./api-client";

function mockFetch(response: () => Promise<Response>) {
  const fetchMock = vi.fn(response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => vi.unstubAllGlobals());

describe("callApi", () => {
  it("returns the data", async () => {
    mockFetch(async () => Response.json([1]));
    expect(await callApi("/api/slots")).toEqual({ ok: true, data: [1] });
  });

  it("sends the body as JSON", async () => {
    const fetchMock = mockFetch(async () => Response.json({}));
    await callApi("/api/slots/1", { method: "PATCH", body: { capacity: 4 } });
    expect(fetchMock).toHaveBeenCalledWith("/api/slots/1", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: '{"capacity":4}',
    });
  });

  it("gives the language of an English page", async () => {
    const fetchMock = mockFetch(async () => Response.json({}));
    await callApi("/x", { method: "DELETE", lang: "en" });
    expect(fetchMock).toHaveBeenCalledWith("/x", {
      method: "DELETE",
      headers: { "X-Lang": "en" },
    });
  });

  it("returns the messages of the API", async () => {
    mockFetch(async () =>
      Response.json(
        { error: "Saisie invalide.", fields: { name: "Saisissez un nom." } },
        { status: 400 },
      ),
    );
    expect(await callApi("/api/reservations")).toEqual({
      ok: false,
      error: "Saisie invalide.",
      fields: { name: "Saisissez un nom." },
    });
  });

  it("explains an error without a JSON body, or no network", async () => {
    mockFetch(async () => new Response("oops", { status: 500 }));
    expect(await callApi("/x")).toMatchObject({
      ok: false,
      error: "Une erreur est survenue. Réessayez.",
      fields: {},
    });
    mockFetch(async () => Promise.reject(new TypeError()));
    expect(await callApi("/x")).toMatchObject({
      ok: false,
      error: "Connexion impossible. Vérifiez le réseau et réessayez.",
    });
  });

  it("explains them in the language of the page", async () => {
    mockFetch(async () => new Response("oops", { status: 500 }));
    expect(await callApi("/x", { lang: "en" })).toMatchObject({
      error: "Something went wrong. Please try again.",
    });
    mockFetch(async () => Promise.reject(new TypeError()));
    expect(await callApi("/x", { lang: "en" })).toMatchObject({
      error: "Unable to connect. Check your network and try again.",
    });
  });

  it("leads to /login when the session has expired", async () => {
    const replace = vi.fn();
    vi.stubGlobal("window", { location: { replace } });
    mockFetch(async () => Response.json({}, { status: 401 }));
    expect((await callApi("/x")).ok).toBe(false);
    expect(replace).toHaveBeenCalledWith("/login");
  });
});
