import { PRIVATE_NAMES } from "@/lib/test/private-names";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import registry from "../../registry-sections.json";
import { SUBS } from "@/lib/usage/taxonomy";
import { SECTION_COUNT, SECTION_GROUPS, SECTION_ITEMS } from "./items";

const HOMEPAGE = "https://design.dahomey.dev";

describe("marketing sections", () => {
  it("lists exactly the items of registry-sections.json", () => {
    expect(SECTION_ITEMS.map((i) => i.slug).sort()).toEqual(registry.items.map((i) => i.name).sort());
    expect(SECTION_COUNT).toBe(registry.items.length);
  });

  it("ships files that exist into components/dahomey/sections, with every file they import", () => {
    for (const item of registry.items) {
      const shipped = new Set(item.files.map((f) => f.path));
      for (const f of item.files) {
        expect(existsSync(f.path), f.path).toBe(true);
        expect(f.target).toBe(`@components/dahomey/sections/${f.path.split("/").pop()}`);
        const text = readFileSync(f.path, "utf8");
        for (const [, dep] of text.matchAll(/from "@\/components\/dahomey\/([^"]+)"/g)) {
          const local = `registry/dahomey/ui/${dep}`;
          const viaRegistry = dep.startsWith("motion/") && (item as { registryDependencies?: string[] }).registryDependencies?.includes(`${HOMEPAGE}/r/odometer.json`);
          expect(viaRegistry || [...shipped].some((p) => p.replace(/\.tsx?$/, "") === local), `${item.name} needs ${dep}`).toBe(true);
        }
        if (/from "motion(\/react)?"/.test(text)) expect((item as { dependencies?: string[] }).dependencies, item.name).toContain("motion");
        if (text.includes('"use client"')) expect(text.startsWith('"use client";'), f.path).toBe(true);
      }
    }
  });

  it("uses no gradient, glow, glass or gold, and no client copy", () => {
    for (const item of registry.items)
      for (const f of item.files) {
        const text = readFileSync(f.path, "utf8");
        expect(text, f.path).not.toMatch(/linearGradient|radialGradient|-gradient\(|bg-gradient|drop-shadow|feGaussianBlur|backdrop-blur|backdrop-filter/);
        expect(text, f.path).not.toMatch(/#e0b13b|gold|golden/i);
        expect(text, f.path).not.toMatch(PRIVATE_NAMES);
      }
  });

  it("keeps the names of the source projects off the site", () => {
    for (const file of ["lib/sections/items.ts", "components/sections/section-demos.tsx"]) expect(readFileSync(file, "utf8"), file).not.toMatch(PRIVATE_NAMES);
  });

  it("files every item in a group and a real usage sub-section, with docs", () => {
    const subs = new Set(SUBS.map((s) => s.id));
    for (const item of SECTION_ITEMS) {
      expect(SECTION_GROUPS.map((g) => g.id)).toContain(item.group);
      expect(subs.has(item.sub), `${item.slug} → ${item.sub}`).toBe(true);
      expect(item.a11y.length).toBeGreaterThan(1);
      expect(item.api.length).toBeGreaterThan(1);
      expect(item.usage).toContain("@/components/dahomey/sections/");
    }
  });

  it("names no registry item twice across registry files", async () => {
    const others = ["registry.json", "registry-motion.json", "registry-calendar.json", "registry-blocks.json", "registry-sign.json", "registry-charts.json", "registry-ai.json", "registry-data.json"];
    for (const file of others) {
      const names = (JSON.parse(readFileSync(file, "utf8")) as { items: { name: string }[] }).items.map((i) => i.name);
      for (const item of registry.items) expect(names, file).not.toContain(item.name);
    }
  });
});
