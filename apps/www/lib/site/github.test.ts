import { afterEach, describe, expect, it, vi } from "vitest";
import { GITHUB_REPO, fetchStars, formatStars } from "./github";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("formatStars", () => {
  it("writes counts the French way", () => {
    expect(formatStars(0)).toBe("0");
    expect(formatStars(999)).toBe("999");
    expect(formatStars(1000)).toBe("1k");
    expect(formatStars(12_400)).toBe("12,4k");
    expect(formatStars(12_449)).toBe("12,4k");
    expect(formatStars(150_000)).toBe("150k");
  });
});

describe("fetchStars", () => {
  it("reads stargazers_count and caches for an hour", async () => {
    const fetchMock = vi.fn(async () => Response.json({ stargazers_count: 42 }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(fetchStars()).resolves.toBe(42);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit & { next?: { revalidate?: number } }];
    expect(url).toBe(`https://api.github.com/repos/${GITHUB_REPO}`);
    expect(init.next?.revalidate).toBe(3600);
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it("returns null on a failed request (private repo, rate limit)", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("Not Found", { status: 404 })));
    await expect(fetchStars()).resolves.toBeNull();
    vi.stubGlobal("fetch", vi.fn(async () => new Response("", { status: 403 })));
    await expect(fetchStars()).resolves.toBeNull();
  });

  it("returns null on a network error or an unexpected body", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new Error("offline"))));
    await expect(fetchStars()).resolves.toBeNull();
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ message: "?" })));
    await expect(fetchStars()).resolves.toBeNull();
  });
});
