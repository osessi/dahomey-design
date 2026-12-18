import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/chamaac.curation.json";
import registry from "../../registry-chamaac.json";
import meta from "./chamaac/meta.json";

const read = (rel: string) => readFileSync(join(__dirname, "../../registry/dahomey/chamaac", rel), "utf8");
const files = (slug: string) => meta.items.find((i) => i.slug === slug)!.files.map(read).join("\n");

describe("Chamaac import", () => {
  it("lists the kept items, each with a French title and a usage sub-section", () => {
    const listed: Record<string, string> = curation.listed;
    const fr: Record<string, string[]> = curation.fr;
    expect(meta.count).toBe(Object.keys(listed).length);
    for (const item of meta.items) {
      expect(fr[item.slug]?.[0]).toBe(item.title);
      expect(item.usage).toBeTruthy();
    }
    expect(registry.items.every((i) => i.name.startsWith("chamaac-"))).toBe(true);
  });

  it("strict filtering: no shader, glow, shimmer, three.js, GSAP or Tabler, and the licence notice everywhere", () => {
    const slugs = meta.items.map((i) => i.slug);
    for (const n of ["electric-mist", "liquid-chrome", "nebula", "shimmer-button", "glowing-border-button", "light-speed"]) expect(slugs).not.toContain(n);
    for (const item of registry.items) for (const d of item.dependencies ?? []) expect(d).not.toMatch(/^three$|^@react-three\/|^gsap|^@gsap\/|^@tabler\//);
    for (const item of meta.items) expect(files(item.slug)).toContain("Copyright (c) 2026 Amarnath. MIT licence.");
  });

  it("draws its icons in currentColor and its demos with Dahomey photos, not stock ones", () => {
    for (const item of meta.items.filter((i) => i.category === "icones")) expect(files(item.slug)).toContain('stroke="currentColor"');
    const demo = readFileSync(join(__dirname, "../../components/imported/demos/chamaac/feature-steps.tsx"), "utf8");
    expect(demo).not.toMatch(/unsplash/);
    expect(demo).toContain("/demo-media/photos/");
  });
});
