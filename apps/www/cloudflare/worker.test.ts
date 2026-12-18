import { beforeAll, describe, expect, it } from "vitest";
import worker, { type Env } from "./worker";

const ORIGIN = "https://design.dahomey.dev";
const head = { locales: ["fr", "en"], defaultLocale: "fr", redirects: [], shards: [[0, 2]] };

// A bucket holding only the index head: every stored file is missing.
const env = {
  BUILD: "b",
  PAGES: {
    get: async (key: string) =>
      key === "idx/b/head.json" ? { text: async () => JSON.stringify(head), arrayBuffer: async () => new ArrayBuffer(0) } : null,
  },
} as unknown as Env;
const ctx = { waitUntil: () => {} };

beforeAll(() => {
  // The Workers cache, always missing.
  (globalThis as unknown as { caches: unknown }).caches = { default: { match: async () => undefined, put: async () => {} } };
});

const get = (path: string) => worker.fetch(new Request(`${ORIGIN}${path}`), env, ctx);

describe("worker redirects", () => {
  it.each(["//evil.com", "/%2F%2Fevil.com", "/fr//evil.com", "/\\evil.com", "//evil.com/", "/\\evil.com/", "/fr/%2F%2Fevil.com"])(
    "never sends %s to another site",
    async (path) => {
      const res = await get(path);
      const location = res.headers.get("location");
      if (location === null) expect(res.status).toBe(404);
      else {
        expect(location).toMatch(/^\/(?![/\\])/);
        expect(new URL(location, ORIGIN).origin).toBe(ORIGIN);
      }
    },
  );

  it("drops the default language prefix, keeping the encoded path and the query", async () => {
    const res = await get("/fr/docs/caf%C3%A9?x=1");
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("/docs/caf%C3%A9?x=1");
    expect((await get("/fr")).headers.get("location")).toBe("/");
  });

  it("removes a trailing slash", async () => {
    const res = await get("/docs/");
    expect(res.status).toBe(308);
    expect(res.headers.get("location")).toBe("/docs");
  });

  it("answers 404 for a missing page", async () => {
    expect((await get("/nothing-here")).status).toBe(404);
    expect((await get("/r/nothing.json")).status).toBe(404);
  });
});
