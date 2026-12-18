import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/wideset.curation.json";
import registry from "../../registry-wideset.json";
import meta from "./wideset/meta.json";

const css = readFileSync(join(__dirname, "../../registry/dahomey/wideset/styles/wideset.css"), "utf8");
const files = (slug: string) => meta.items.find((i) => i.slug === slug)!.files.map((f) => readFileSync(join(__dirname, "../../registry/dahomey/wideset", f), "utf8")).join("\n");

describe("Wideset import", () => {
  it("draws every Wideset class with Dahomey's tokens: no Wideset palette, no drop shadow, radii up to 12px", () => {
    expect(css).not.toMatch(/--ws-colors-/);
    expect(css).toMatch(/--ws-static-fill-background: var\(--background\)/);
    expect(css).toMatch(/--ws-dynamic-fill-primary-default: var\(--primary\)/);
    expect(css).toMatch(/--ws-dynamic-text-on-primary-default: var\(--primary-foreground\)/);
    expect(css).toMatch(/--ws-radius-600: 0\.75rem/);
    expect(css).not.toMatch(/rgba\(0, 0, 0, 0\.0\d\)/);
    expect(css).toContain('[data-theme="dark"]');
  });

  it("uses lucide, never Remix Icon, and keeps the licence notice in every file", () => {
    for (const item of meta.items) {
      const code = files(item.slug);
      expect(code).not.toMatch(/from ["']@remixicon\/react["']/);
      expect(code).toContain("Copyright 2026 Widelab. Apache-2.0 licence.");
    }
  });

  it("shows neutral sample content: no sample portraits, no Wideset sample names or brands", () => {
    for (const item of meta.items) {
      const code = files(item.slug);
      expect(code).not.toMatch(/data:image\/jpeg;base64/);
      expect(code).not.toMatch(/Maya Okafor|Northwind|Google Calendar|Next\.js 16/);
    }
  });

  it("lists only the curated screens, each with a French title and a usage sub-section", () => {
    expect(meta.count).toBe(Object.keys(curation.include).length);
    const fr: Record<string, string[]> = curation.fr;
    for (const item of meta.items) {
      expect(fr[`block-${item.slug}`]?.[0]).toBe(item.title);
      expect(item.usage).toBeTruthy();
    }
    expect(registry.items.every((i) => i.name.startsWith("wideset-"))).toBe(true);
    expect(registry.items.find((i) => i.name === "wideset-styles")).toBeTruthy();
  });
});
