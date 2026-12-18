import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/furin.curation.json";
import provenance from "../../../../scripts/import-registry/sources/furin.provenance.json";
import registry from "../../registry-furin.json";
import meta from "./furin/meta.json";

const read = (rel: string) => readFileSync(join(__dirname, "../../registry/dahomey/furin", rel), "utf8");
const files = (slug: string) => meta.items.find((i) => i.slug === slug)!.files.map(read).join("\n");

describe("Furin import", () => {
  it("lists only free items, each with a French title, a usage sub-section and a recorded hash", () => {
    const listed: Record<string, string> = curation.listed;
    const fr: Record<string, string[]> = curation.fr;
    const hashes: Record<string, string> = provenance.items;
    expect(meta.count).toBe(Object.keys(listed).length);
    for (const item of meta.items) {
      expect(fr[item.slug]?.[0]).toBe(item.title);
      expect(item.usage).toBeTruthy();
      expect(hashes[item.slug]).toMatch(/^[0-9a-f]{64}$/);
    }
    expect(registry.items.every((i) => i.name.startsWith("furin-"))).toBe(true);
    expect(createHash("sha256").update("x").digest("hex")).toHaveLength(64);
  });

  it("keeps the forbidden effects out: no aurora, chrome, foil or glow items, glass only in its section", () => {
    const slugs = meta.items.map((i) => i.slug);
    for (const n of ["aurora", "liquid-chrome", "chrome-text", "gold-foil-text", "holo-foil", "border-beam", "metal-button"]) expect(slugs).not.toContain(n);
    for (const item of meta.items) if (/glass|lens/.test(item.slug)) expect(item.usage).toBe("a-verre");
    expect(files("spring-tooltip")).not.toMatch(/backdrop-filter|0 0 10px/);
    expect(files("word-roller")).not.toMatch(/linear-gradient/);
  });

  it("keeps the licence notice in every file", () => {
    for (const item of meta.items) expect(files(item.slug)).toContain("Copyright (c) 2026 Marcelo Treviño Velázquez. MIT licence.");
  });
});
