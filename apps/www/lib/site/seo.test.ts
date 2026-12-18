import { describe, expect, it, vi } from "vitest";

// The MDX collection only exists in a Next build: two guide pages stand in for it.
vi.mock("@/lib/source", () => ({ source: { getPages: () => [{ url: "/docs" }, { url: "/docs/installation" }] } }));
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { getItems } from "@/lib/registry";
import { SITE_URL } from "./install";

describe("sitemap and robots", () => {
  it("lists the public pages on the registry homepage, never /dev", () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toContain(SITE_URL);
    expect(urls).toContain(`${SITE_URL}/docs/installation`);
    expect(urls).toContain(`${SITE_URL}/pro`);
    for (const item of getItems()) expect(urls).toContain(`${SITE_URL}/docs/components/${item.name}`);
    // The /dev route, not a page whose slug starts with « dev » (device-mockup…).
    expect(urls.some((url) => /^\/dev(\/|$)/.test(new URL(url).pathname))).toBe(false);
    expect(new Set(urls).size).toBe(urls.length);
  });

  it("keeps crawlers out of /dev and points at the sitemap", () => {
    const rules = robots();
    expect(rules.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
    expect(JSON.stringify(rules.rules)).toContain("/dev/");
  });
});
