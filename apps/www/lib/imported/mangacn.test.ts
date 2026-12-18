import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/mangacn.curation.json";
import registry from "../../registry-mangacn.json";
import meta from "./mangacn/meta.json";

const read = (rel: string) => readFileSync(join(__dirname, "../../registry/dahomey/mangacn", rel), "utf8");
const files = (slug: string) => meta.items.find((i) => i.slug === slug)!.files.map(read).join("\n");
const css = read("styles/mangacn.css");

describe("mangacn import", () => {
  it("lists the manga pieces, each with a French title and a usage sub-section", () => {
    const listed: Record<string, string> = curation.listed;
    const fr: Record<string, string[]> = curation.fr;
    expect(meta.count).toBe(Object.keys(listed).length);
    for (const item of meta.items) {
      expect(fr[item.slug]?.[0]).toBe(item.title);
      expect(item.usage).toBeTruthy();
    }
    expect(registry.items.every((i) => i.name.startsWith("mangacn-"))).toBe(true);
  });

  it("keeps the licence notice and installs no font or `cn` package", () => {
    for (const item of meta.items) expect(files(item.slug)).toContain("Copyright (c) 2026 Romcharted. MIT licence.");
    for (const item of registry.items) for (const d of item.dependencies ?? []) expect(d).not.toMatch(/^cn$|^@fontsource/);
  });

  it("draws ink and paper with Dahomey's tokens: the stylesheet repaints nothing global", () => {
    expect(css).not.toMatch(/--primary:\s*var\(--ink\)|--radius:\s*0rem|^\.dark\b|data-accent=|dialog-overlay|^\s*body\s*\{/m);
    expect(css).not.toMatch(/--font-sans:|--font-heading:/);
    expect(css).toContain("--mg-accent: var(--primary);");
    for (const item of meta.items) expect(files(item.slug)).not.toMatch(/(?<![\w-])(bg|border|text)-primary(-foreground)?(?![\w-])|\[\.dark_&\]/);
  });

  it("wraps Dahomey's Button and Badge, never shadcn's", () => {
    expect(read("ui/button.tsx")).toContain('from "@/components/dahomey/button"');
    expect(read("ui/badge.tsx")).toContain('from "@/components/dahomey/badge"');
  });
});
