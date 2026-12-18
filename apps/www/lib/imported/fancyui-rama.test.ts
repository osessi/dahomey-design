import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/fancyui-rama.curation.json";
import registry from "../../registry-fancyui-rama.json";
import meta from "./fancyui-rama/meta.json";

const read = (rel: string) => readFileSync(join(__dirname, "../../registry/dahomey/fancyui-rama", rel), "utf8");

describe("fancyui-rama import", () => {
  it("lists the kept components with French titles, each filed by usage", () => {
    const listed: Record<string, { fr: string[] }> = curation.listed;
    expect(meta.count).toBe(Object.keys(listed).length);
    for (const item of meta.items) {
      expect(listed[item.slug]?.fr[0]).toBe(item.title);
      expect(item.usage).toMatch(item.category === "verre" ? /^a-verre$/ : /^(an-|f-)/);
    }
    expect(registry.items.every((i) => i.name.startsWith("rama-"))).toBe(true);
  });

  it("gives every component of the library a reason when it is not listed", () => {
    const all = [...Object.keys(curation.listed), ...Object.keys(curation.duplicates), ...Object.keys(curation.excluded)];
    expect(new Set(all).size).toBe(all.length);
    expect(all.length).toBe(160);
    for (const n of ["glow-border", "neon-border", "rainbow-button", "gradient-button", "fireworks-hdr"]) expect(Object.keys(curation.excluded)).toContain(n);
  });

  it("turns the gift's light burst and the sun's halo off, keeps the licence notice and drops .js suffixes", () => {
    const gift = read("gift-reveal/gift-reveal-core.ts");
    expect(gift).toContain('glowColor: "transparent"');
    expect(gift).toContain('ribbonColor: "var(--background)"');
    expect(read("sun-switch/SunSwitch.tsx")).toContain("haloCells = 0,");
    // Glass is listed, without the frosted pane's conic-gradient rim or the frost's glints.
    expect(read("frosted-glass/FrostedGlass.tsx")).toContain("border = false,");
    expect(read("frost-glass/frost-glass-core.ts")).toContain("sparkle: 0,");
    const ornament = read("ornament/Ornament.tsx");
    expect(ornament.startsWith('"use client";')).toBe(true);
    expect(ornament).toContain("Copyright (c) 2025 RamaHerbin. MIT licence.");
    expect(ornament).not.toMatch(/from "\.[^"]*\.js"/);
  });
});
