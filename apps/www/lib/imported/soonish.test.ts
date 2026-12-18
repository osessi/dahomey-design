import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/soonish.curation.json";
import registry from "../../registry-soonish.json";
import meta from "./soonish/meta.json";

const read = (rel: string) => readFileSync(join(__dirname, "../../registry/dahomey/soonish", rel), "utf8");

describe("soonish import", () => {
  it("lists the kept loaders, each with a French title, filed under Chargements", () => {
    const listed: Record<string, string> = curation.listed;
    const fr: Record<string, string[]> = curation.fr;
    expect(meta.count).toBe(Object.keys(listed).length);
    for (const item of meta.items) {
      expect(fr[item.slug]?.[0]).toBe(item.title);
      expect(item.usage).toMatch(/^ch-/);
    }
    expect(registry.items.every((i) => i.name.startsWith("soonish-"))).toBe(true);
  });

  it("leaves out the loaders ported from the dot-matrix reference and the glow halos", () => {
    const slugs = meta.items.map((i) => i.slug);
    for (const n of ["neon-drift", "core-spiral", "twin-orbit", "prism-sweep", "flux-columns", "echo-ring", "origin-wave", "outline", "rings", "rose", "lumen-bloom", "halo"]) expect(slugs).not.toContain(n);
  });

  it("draws in the theme's primary, with no glow layer and the licence notice", () => {
    const loader = read("Loader.tsx");
    expect(loader).not.toMatch(/oklch\(/);
    expect(loader).toContain("color ?? 'var(--primary)'");
    const css = read("styles/base.css");
    expect(css).not.toMatch(/radial-gradient|inset: -60%/);
    expect(css).toContain("Copyright (c) 2026 Rushikesh Mahajan. MIT licence.");
  });
});
