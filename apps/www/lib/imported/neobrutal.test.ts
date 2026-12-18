import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/neobrutal.curation.json";
import registry from "../../registry-neobrutal.json";
import meta from "./neobrutal/meta.json";

const read = (rel: string) => readFileSync(join(__dirname, "../../registry/dahomey/neobrutal", rel), "utf8");
const demo = (slug: string) => readFileSync(join(__dirname, "../../components/imported/demos/neobrutal", `${slug}.tsx`), "utf8");

describe("neobrutal-ui import", () => {
  it("lists the curated items, each with a French title, all in the neo-brutalist style sub-section", () => {
    const listed: Record<string, string> = curation.listed;
    const fr: Record<string, string[]> = curation.fr;
    expect(meta.count).toBe(Object.keys(listed).length);
    for (const item of meta.items) {
      expect(fr[item.slug]?.[0]).toBe(item.title);
      expect(item.usage).toBe("a-neobrutal");
    }
    expect(registry.items.every((i) => i.name.startsWith("neobrutal-"))).toBe(true);
    expect(registry.items.some((i) => /theme-|neobrutal-neobrutal-ui/.test(i.name))).toBe(false);
  });

  it("draws the style from Dahomey's tokens: ink offset shadows only, no token of its own left", () => {
    for (const item of meta.items) {
      const code = item.files.map(read).join("\n");
      expect(code).toContain("Copyright (c) 2023 Samuel Breznjak. MIT licence.");
      expect(code).not.toMatch(/(?<![\w-])(?:bg|text|border|outline)-(?:main|secondary-background|overlay)(?![\w-])|shadow-shadow|rounded-base|var\(--(?:main|secondary-background|box-shadow|border)\b/);
      for (const shadow of code.match(/shadow-\[[^\]]+\]/g) ?? []) expect(shadow).toMatch(/var\(--foreground\)/);
    }
  });

  it("keeps sample copy neutral", () => {
    for (const item of meta.items) {
      const text = `${item.files.map(read).join("\n")}\n${demo(item.slug)}`;
      expect(text).not.toMatch(/GitHub|LinkedIn|Google|PayPal|John Doe|Next\.js|shadcn|Tailwind CSS|gmail\.com/);
    }
  });
});
