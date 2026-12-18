import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/optics.curation.json";
import registry from "../../registry-optics.json";
import meta from "./optics/meta.json";

const read = (rel: string) => readFileSync(join(__dirname, "../../registry/dahomey/optics", rel), "utf8");

describe("Optics import", () => {
  it("lists only Optics' own components missing from Dahomey, each with a French title and a usage sub-section", () => {
    const fr: Record<string, string[]> = curation.fr;
    expect(meta.items.map((i) => i.slug).sort()).toEqual(Object.keys(curation.listed).sort());
    for (const item of meta.items) {
      expect(fr[item.slug]?.[0]).toBe(item.title);
      expect(item.usage).toBeTruthy();
    }
    for (const credited of ["star-rating", "theme-switcher", "spinner", "kbd"]) expect(registry.items.some((i) => i.name === `optics-${credited}`)).toBe(false);
  });

  it("draws the button flat: no gradient fill, text shadow, tinted or drop shadow", () => {
    const button = read("button.jsx");
    expect(button).toContain("Copyright (c) 2025 Agustín Mayol. MIT licence.");
    expect(button).not.toMatch(/bg-linear|bg-radial|text-shadow:|inset-shadow|shadow-zinc|shadow-md/);
    expect(read("guided-tour.jsx")).not.toMatch(/ shadow-md/);
  });
});
