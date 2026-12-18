import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/tweenly.curation.json";
import registry from "../../registry-tweenly.json";
import meta from "./tweenly/meta.json";

const read = (rel: string) => readFileSync(join(__dirname, "../../registry/dahomey/tweenly", rel), "utf8");

describe("tweenly import", () => {
  it("lists only the curated components, each with a French title and a usage sub-section", () => {
    const fr: Record<string, string[]> = curation.fr;
    expect(meta.items.map((i) => i.slug).sort()).toEqual(Object.keys(curation.listed).sort());
    for (const item of meta.items) {
      expect(fr[item.slug]?.[0]).toBe(item.title);
      expect(item.usage).toBeTruthy();
    }
  });

  it("uses no GSAP and draws its accent from Dahomey's tokens", () => {
    for (const item of registry.items) expect(item.dependencies ?? []).not.toContain("gsap");
    for (const item of meta.items) {
      const code = item.files.map(read).join("\n");
      expect(code).toContain("Copyright (c) 2026 Manjunath Irukulla. MIT licence.");
      expect(code).not.toMatch(/from "gsap"|#ff4d12|#ff6a2b|#f0591f/i);
    }
    expect(read("stamp-card/stamp-card.tsx")).toContain("glare = false,");
  });
});
