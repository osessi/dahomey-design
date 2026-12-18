import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/crucible.curation.json";
import provenance from "../../../../scripts/import-registry/sources/crucible.provenance.json";
import registry from "../../registry-crucible.json";
import meta from "./crucible/meta.json";

const read = (rel: string) => readFileSync(join(__dirname, "../../registry/dahomey/crucible", rel), "utf8");
const files = (slug: string) => meta.items.find((i) => i.slug === slug)!.files.map(read).join("\n");

describe("Crucible import", () => {
  it("installs only free items, each recorded with the hash of the JSON it came from", () => {
    const hashes: Record<string, { sha256: string }> = provenance.items;
    for (const item of registry.items) {
      const name = item.name.replace(/^crucible-/, "");
      expect(hashes[name]?.sha256).toMatch(/^[0-9a-f]{64}$/);
    }
    expect(provenance.licence.text).toContain("released under the MIT License");
  });

  it("keeps the licence notice in every file and lists only the curated items with French titles and a usage", () => {
    const fr: Record<string, string[]> = curation.fr;
    for (const item of meta.items) {
      expect(files(item.slug)).toContain("Copyright (c) 2026 Crucible (crucibleui.com). MIT licence.");
      expect(fr[item.slug]?.[0]).toBe(item.title);
      expect(item.usage).toBeTruthy();
    }
    expect(meta.items.map((i) => i.slug)).not.toContain("tally");
  });

  it("draws with Dahomey's tokens: no glows, blurred backdrops or decorative gradient fills", () => {
    for (const item of meta.items) {
      const code = files(item.slug);
      expect(code).not.toMatch(/backdrop-blur|drop-shadow\(0 0/);
      expect(code).not.toMatch(/linear-gradient\(90deg, \$\{heatColors|radial-gradient\(60% 140%/);
    }
    // Canvas items read the theme at run time.
    expect(files("swell")).toContain('tokenColor("background")');
    expect(files("winnow")).toContain("useTokenVersion");
  });

  it("shows neutral sample names", () => {
    for (const item of meta.items) expect(files(item.slug)).not.toMatch(/Northwind|Mara Okafor|ada@company\.com/);
  });
});
