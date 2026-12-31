import { expect, it } from "vitest";
import { assertCanSeed } from "./seed-guard";

const remote = "postgresql://lina:secret@db.example.com:5432/resaresto";

it.each([
  "postgresql://lina:secret@localhost:5432/resaresto",
  "postgresql://lina:secret@127.0.0.1/resaresto",
  "postgresql:///resaresto?host=/var/run/postgresql",
])("accepts the local database %s", (DATABASE_URL) => {
  expect(() => assertCanSeed({ DATABASE_URL })).not.toThrow();
});

it.each([
  remote,
  "postgresql://lina:secret@localhost/resaresto?host=db.example.com",
])("refuses the remote database %s, without its password", (DATABASE_URL) => {
  expect(() => assertCanSeed({ DATABASE_URL })).toThrow(/db\.example\.com/);
  expect(() => assertCanSeed({ DATABASE_URL })).not.toThrow(/secret/);
});

it("needs the exact host to seed a remote database", () => {
  const env = { DATABASE_URL: remote };

  expect(() => assertCanSeed({ ...env, ALLOW_SEED_HOST: "1" })).toThrow();
  expect(() =>
    assertCanSeed({ ...env, ALLOW_SEED_HOST: "db.example.com" }),
  ).not.toThrow();
});

it("always refuses in production, and without a database", () => {
  expect(() =>
    assertCanSeed({
      NODE_ENV: "production",
      DATABASE_URL: remote,
      ALLOW_SEED_HOST: "db.example.com",
    }),
  ).toThrow(/production/);
  expect(() => assertCanSeed({})).toThrow(/DATABASE_URL/);
});
