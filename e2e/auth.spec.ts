import { expect, test } from "@playwright/test";

test.describe("sans connexion", () => {
  test("les routes du personnel répondent 401", async ({ request }) => {
    expect((await request.get("/api/users")).status()).toBe(401);
    expect((await request.post("/api/users", { data: {} })).status()).toBe(401);
    expect((await request.delete("/api/auth")).status()).toBe(401);
    const list = await request.get("/api/reservations?date=2026-12-04");
    expect(list.status()).toBe(401);
    const change = await request.patch("/api/reservations/1", { data: {} });
    expect(change.status()).toBe(401);
    expect((await request.get("/api/slots")).status()).toBe(401);
    expect((await request.put("/api/slots", { data: {} })).status()).toBe(401);
  });

  for (const path of ["/dashboard", "/dashboard/creneaux"]) {
    test(`${path} renvoie vers la connexion`, async ({ request }) => {
      const response = await request.get(path, { maxRedirects: 0 });

      expect(response.status()).toBe(307);
      expect(response.headers().location).toContain("/login");
    });
  }
});

// Needs `npm run migrate`, `npm run seed` and SESSION_SECRET in .env.
test("le compte de démo se connecte puis se déconnecte", async ({ page }) => {
  await page.goto("/");
  const call = (method: string, path: string, body?: object) =>
    page.evaluate(
      async ([method, path, body]) => {
        const response = await fetch(path as string, {
          method: method as string,
          headers: { "Content-Type": "application/json" },
          body: body ? JSON.stringify(body) : undefined,
        });
        return response.status;
      },
      [method, path, body] as const,
    );
  const demo = { email: "demo@example.com", password: "demo1234" };

  expect(await call("POST", "/api/auth", demo)).toBe(204);
  expect(await call("GET", "/api/users")).toBe(200);
  expect(await call("DELETE", "/api/auth")).toBe(204);
  expect(await call("GET", "/api/users")).toBe(401);
});
