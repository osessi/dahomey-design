import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/neumorphism.curation.json";
import registry from "../../registry-neumorphism.json";
import meta from "./neumorphism/meta.json";

const read = (rel: string) => readFileSync(join(__dirname, "../../registry/dahomey/neumorphism", rel), "utf8");
const styles = read("styles/neumorphism.css");

describe("Neumorphism UI import", () => {
  it("lists the curated items, each with a French title, all in the neumorphic style sub-section", () => {
    const listed: Record<string, string> = curation.listed;
    const fr: Record<string, string[]> = curation.fr;
    expect(meta.count).toBe(Object.keys(listed).length);
    for (const item of meta.items) {
      expect(fr[item.slug]?.[0]).toBe(item.title);
      expect(item.usage).toBe("a-neumorphique");
    }
    expect(registry.items.every((i) => i.name.startsWith("neumorphism-"))).toBe(true);
    expect(registry.items.some((i) => /style-|neumorphism-neumorphism-ui/.test(i.name))).toBe(false);
  });

  it("sets its variables from Dahomey's tokens: neutral shadows, flat fills, no page token overwritten", () => {
    expect(styles).toMatch(/--neu-surface: var\(--surface-2\);/);
    expect(styles).toMatch(/--neu-fill-raised: none;/);
    expect(styles).toMatch(/--neu-shadow-primary: var\(--neu-shadow-raised-sm\);/);
    expect(styles).not.toMatch(/^\s*--(?:background|foreground|primary|border|muted|surface-\d)\s*:/m);
    expect(styles).not.toMatch(/gradient|var\(--(?:primary|brand-2|brand-3|destructive)\)[^;]*\d+px/);
  });

  it("every part ships the stylesheet, no blurred backdrop and neutral copy", () => {
    for (const item of registry.items) {
      expect(item.files.some((f) => f.path.endsWith("styles/neumorphism.css"))).toBe(true);
      expect(item.docs).toContain("neumorphism.css");
    }
    for (const item of meta.items) {
      const code = item.files.map(read).join("\n");
      expect(code).toContain("Copyright (c) 2026 andongmin94. MIT licence.");
      expect(code).not.toMatch(/backdrop-blur|Sora Han|Alex Kim|Tailwind CSS|workspace\.jpg|github\.com\/andongmin94/);
    }
  });
});
