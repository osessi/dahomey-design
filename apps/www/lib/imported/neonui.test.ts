import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/neonui.curation.json";
import registry from "../../registry-neonui.json";
import meta from "./neonui/meta.json";

const read = (rel: string) => readFileSync(join(__dirname, "../../registry/dahomey/neonui", rel), "utf8");
const demo = (slug: string) => readFileSync(join(__dirname, "../../components/imported/demos/neonui", `${slug}.tsx`), "utf8");
// Visible text only: comments may name the source.
const visible = (code: string) => code.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, "");

describe("Lagune Ops import (ui.neon.com registry)", () => {
  it("lists the curated items, each with a French title and a usage sub-section", () => {
    const fr: Record<string, string[]> = curation.fr;
    expect(meta.items.map((i) => i.slug).sort()).toEqual(Object.keys(curation.listed).sort());
    for (const item of meta.items) {
      expect(fr[item.slug]?.[0]).toBe(item.title);
      expect(item.usage).toBeTruthy();
    }
    expect(meta.page.title).toBe("Lagune Ops");
  });

  it("shows no vendor mark or name, and no Hugeicons", () => {
    for (const item of registry.items) {
      expect(item.dependencies ?? []).not.toContain("@hugeicons/react");
      expect(item.name).not.toMatch(/neon-(loader|aurora|tokens)/);
    }
    for (const item of meta.items) {
      const code = visible(`${item.files.map(read).join("\n")}\n${demo(item.slug)}`);
      expect(code).not.toMatch(/\bNeon\b|neon\.tech|neondb|@hugeicons|NEON_MARK|aws-us/);
    }
  });
});
