import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/bevel.curation.json";
import registry from "../../registry-bevel.json";
import meta from "./bevel/meta.json";

const read = (rel: string) => readFileSync(join(__dirname, "../../registry/dahomey/bevel", rel), "utf8");
const styles = read("styles/bevel.css");

describe("Bevel import", () => {
  it("lists the paper and ink objects only, each with a French title and a usage sub-section", () => {
    const listed: Record<string, string> = curation.listed;
    const fr: Record<string, string[]> = curation.fr;
    expect(meta.count).toBe(Object.keys(listed).length);
    for (const item of meta.items) {
      expect(fr[item.slug]?.[0]).toBe(item.title);
      expect(item.usage).toBeTruthy();
    }
    expect(registry.items.every((i) => i.name.startsWith("bevel-"))).toBe(true);
  });

  it("flattens Bevel's light: no highlight, shade, cast shadow, glow or sheen; dark mode is Dahomey's", () => {
    for (const token of ["highlight", "highlight-strong", "shade", "shade-strong", "cast"]) expect(styles).toMatch(new RegExp(`--bevel-${token}: transparent;`));
    expect(styles).not.toMatch(/(?:^|\n)\s*\.dark\b/);
    expect(styles).toContain('[data-theme="dark"]');
    expect(styles).not.toMatch(/box-shadow: 0 0 6px/);
  });

  it("keeps the licence notice in every file and ships the stylesheet with its note", () => {
    for (const item of meta.items) for (const f of item.files) expect(read(f)).toContain("Copyright (c) 2026 the Bevel authors. MIT licence.");
    for (const item of registry.items) {
      expect(item.files.some((f) => f.path.endsWith("styles/bevel.css"))).toBe(true);
      expect(item.docs).toContain("bevel.css");
    }
  });
});
