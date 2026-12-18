import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import registry from "../../registry-charts.json";
import { CHART_COUNT, CHART_ITEMS, CHART_SECTIONS } from "./items";

describe("chart items", () => {
  it("lists exactly the items of registry-charts.json", () => {
    expect(CHART_ITEMS.map((i) => i.slug).sort()).toEqual(registry.items.map((i) => i.name).sort());
    expect(CHART_COUNT).toBe(registry.items.length);
  });

  it("ships files that exist, into components/dahomey/charts (format-number into motion), with d3 and motion", () => {
    for (const item of registry.items) {
      expect(item.dependencies).toEqual(expect.arrayContaining(["motion", "d3-scale", "d3-shape"]));
      for (const f of item.files) {
        expect(existsSync(f.path), f.path).toBe(true);
        const dir = f.path.endsWith("format-number.ts") ? "motion" : "charts";
        expect(f.target).toBe(`@components/dahomey/${dir}/${f.path.split("/").pop()}`);
      }
      // Every file a chart imports with a relative path is shipped with it.
      const shipped = new Set(item.files.map((f) => f.path.split("/").pop()!.replace(/\.tsx?$/, "")));
      for (const f of item.files) {
        const text = readFileSync(f.path, "utf8");
        for (const [, dep] of text.matchAll(/from "\.\/([\w-]+)"/g)) expect(shipped.has(dep), `${item.name}: ${f.path} imports ./${dep}`).toBe(true);
      }
    }
  });

  it("uses no gradient and no glow", () => {
    for (const item of registry.items)
      for (const f of item.files) {
        const text = readFileSync(f.path, "utf8");
        expect(text, f.path).not.toMatch(/linearGradient|radialGradient|-gradient\(|drop-shadow|feGaussianBlur/);
      }
  });

  it("puts every item in a section, with docs", () => {
    for (const item of CHART_ITEMS) {
      expect(CHART_SECTIONS.map((s) => s.id)).toContain(item.section);
      expect(item.a11y.length).toBeGreaterThan(1);
      expect(item.api.length).toBeGreaterThan(2);
      expect(item.usage).toContain(`@/components/dahomey/charts/`);
    }
  });

  it("names no registry item twice across registry files", async () => {
    const main = (await import("../../registry.json")).default.items.map((i: { name: string }) => i.name);
    for (const item of registry.items) expect(main).not.toContain(item.name);
  });
});
