import { NextRequest } from "next/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createSessionToken, SESSION_COOKIE } from "@/lib/session";
import type { listSlots, updateSlotCapacity } from "@/lib/slots";
import { createGetHandler, createPatchHandler } from "./handler";

const listDouble = vi.fn<typeof listSlots>();
const updateDouble = vi.fn<typeof updateSlotCapacity>();
const GET = createGetHandler({ listSlots: listDouble });
const PATCH = createPatchHandler({ updateSlotCapacity: updateDouble });
const slot = { id: 6, time: "20:00", capacity: 10 };

beforeEach(() => {
  listDouble.mockReset();
  updateDouble.mockReset();
  vi.stubEnv("SESSION_SECRET", "a".repeat(32));
});
afterEach(() => {
  vi.unstubAllEnvs();
});

function headers(connected: boolean): HeadersInit {
  return connected
    ? { cookie: `${SESSION_COOKIE}=${createSessionToken(1)}` }
    : {};
}

function get(connected = true) {
  return GET(
    new NextRequest("http://localhost:3000/api/slots", {
      headers: headers(connected),
    }),
  );
}

function patch(id: string, body: string, connected = true) {
  return PATCH(
    new NextRequest(`http://localhost:3000/api/slots/${id}`, {
      method: "PATCH",
      body,
      headers: headers(connected),
    }),
    { params: Promise.resolve({ id }) },
  );
}

it("lists the slots", async () => {
  listDouble.mockResolvedValue([slot]);

  const response = await get();

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual([slot]);
});

it.each([0, 4])("sets the capacity to %d", async (capacity) => {
  updateDouble.mockResolvedValue({ ...slot, capacity });

  const response = await patch("6", JSON.stringify({ capacity }));

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ ...slot, capacity });
  expect(updateDouble).toHaveBeenCalledExactlyOnceWith(6, capacity);
});

it("answers 401 without a session", async () => {
  expect((await get(false)).status).toBe(401);
  expect((await patch("6", '{"capacity":4}', false)).status).toBe(401);
  expect(listDouble).not.toHaveBeenCalled();
  expect(updateDouble).not.toHaveBeenCalled();
});

it.each([
  ["abc", '{"capacity":4}'],
  ["6", "{"],
  ["6", "{}"],
  ["6", '{"capacity":-1}'],
])("answers 400 to the id %s with the body %s", async (id, body) => {
  expect((await patch(id, body)).status).toBe(400);
  expect(updateDouble).not.toHaveBeenCalled();
});

it("answers 404 for an unknown slot", async () => {
  updateDouble.mockResolvedValue(null);

  expect((await patch("99", '{"capacity":4}')).status).toBe(404);
});
