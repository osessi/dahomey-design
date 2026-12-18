import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/elements.curation.json";
import registry from "../../registry-elements.json";
import meta from "./elements/meta.json";

const read = (rel: string) => readFileSync(join(__dirname, "../../registry/dahomey/elements", rel), "utf8");
const files = (slug: string) => meta.items.find((i) => i.slug === slug)!.files.map(read).join("\n");
const demo = (slug: string) => {
  try {
    return readFileSync(join(__dirname, "../../components/imported/demos/elements", `${slug}.tsx`), "utf8");
  } catch {
    return "";
  }
};

describe("Elements import", () => {
  it("keeps the MIT notice in every file and lists curated items with French titles and a usage", () => {
    const fr: Record<string, string[]> = curation.fr;
    for (const item of meta.items) {
      expect(files(item.slug)).toContain("Copyright (c) 2025 Crafter Station. MIT licence.");
      expect(fr[item.slug]?.[0]).toBe(item.title);
      expect(item.usage).toBeTruthy();
    }
  });

  it("imports no brand logo, service integration or vendor-specific item", () => {
    for (const item of registry.items) expect(item.name).not.toMatch(/^elements-(?:clerk|polar|uploadthing|upstash|github|logo|hook-|model-selector|model-info|token-)/);
  });

  it("shows neutral sample copy: no service or AI-vendor names", () => {
    for (const item of meta.items) {
      const shown = `${files(item.slug)}\n${demo(item.slug)}`.replace(/^\s*\*.*$/gm, "");
      expect(shown).not.toMatch(/Clerk|OpenAI|Anthropic|Claude|GPT-4|gpt-4/);
    }
  });
});
