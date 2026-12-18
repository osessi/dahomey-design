import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/affectui.curation.json";
import registry from "../../registry-affectui.json";
import meta from "./affectui/meta.json";

const files = (slug: string) => meta.items.find((i) => i.slug === slug)!.files.map((f) => readFileSync(join(__dirname, "../../registry/dahomey/affectui", f), "utf8")).join("\n");

describe("affectUI import", () => {
  it("imports only items the site marks free, never a « -clean » style file", () => {
    const free: Record<string, string> = curation.free;
    expect(Object.keys(free)).toHaveLength(75);
    for (const item of registry.items) {
      const name = item.name.replace(/^affectui-/, "");
      expect(free[name]).toBeTruthy();
      expect(name).not.toMatch(/-clean$/);
    }
  });

  it("keeps the MIT notice in every file, and lists curated items with French titles and a usage", () => {
    const fr: Record<string, string[]> = curation.fr;
    for (const item of meta.items) {
      expect(files(item.slug)).toContain("Copyright (c) 2026 Florian Höller (adfects). MIT licence.");
      expect(fr[item.slug]?.[0]).toBe(item.title);
      expect(item.usage).toBeTruthy();
    }
  });

  it("draws with Dahomey's tokens in both modes: no literal palette, gradient fill, blurred glow or backdrop", () => {
    for (const item of meta.items) {
      const css = files(item.slug).match(/const css = \/\* css \*\/ `([\s\S]*?)`;/)?.[1] ?? "";
      expect(css).not.toMatch(/#[0-9a-fA-F]{6}\b/);
      expect(css).not.toMatch(/(?<!mask[^;]*)linear-gradient\(/);
      expect(css).not.toMatch(/backdrop-filter:\s*blur|filter:\s*blur\((?:[6-9]|\d{2,})px\)/);
      expect(css).toContain("var(--");
    }
  });

  it("uses lucide icons and neutral sample copy", () => {
    for (const slug of ["email-draft", "profile-menu", "smart-recommendation"]) expect(files(slug)).toMatch(/from "lucide-react"/);
    for (const item of meta.items) expect(files(item.slug)).not.toMatch(/Northwind|northwind\.io|OpenAI|ChatGPT|Claude|Gemini|Jonas Weber/);
  });
});
