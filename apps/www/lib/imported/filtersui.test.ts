import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/filtersui.curation.json";
import registry from "../../registry-filtersui.json";
import meta from "./filtersui/meta.json";

const read = (rel: string) => readFileSync(join(__dirname, "../../registry/dahomey/filtersui", rel), "utf8");
const demo = (slug: string) => readFileSync(join(__dirname, "../../components/imported/demos/filtersui", `${slug}.tsx`), "utf8");
const MAKES = /\b(Toyota|Honda|Tesla|Chevrolet|Volkswagen|Mercedes|Hyundai|Subaru|Mazda|BMW|Audi|Lexus|Nissan|Jeep|Volvo|RAV4|Corolla|Mustang|Civic|Camry)\b/;

describe("FiltersUI import", () => {
  it("lists the curated filters with a French title, in Filtres et règles; duplicates stay installable", () => {
    const fr: Record<string, string[]> = curation.fr;
    expect(meta.items.map((i) => i.slug).sort()).toEqual(Object.keys(curation.listed).sort());
    for (const item of meta.items) {
      expect(fr[item.slug]?.[0]).toBe(item.title);
      expect(item.usage).toBe("d-filtres");
    }
    const names = registry.items.map((i) => i.name);
    for (const dup of Object.keys(curation.duplicates)) {
      expect(names).toContain(`filtersui-${dup}`);
      expect(meta.items.some((i) => i.slug === dup)).toBe(false);
    }
  });

  it("draws from Dahomey's tokens, with no real car make in files or previews", () => {
    for (const item of meta.items) {
      const code = item.files.map(read).join("\n");
      expect(code).toContain("Copyright (c) 2026 Eugen Eşanu. MIT licence.");
      expect(code).not.toMatch(/var\(--fu-(?!scrim)/);
      expect(code).not.toMatch(/backdrop-blur|rounded-\[(16|20|24)px\]/);
      expect(code).not.toMatch(MAKES);
      if (item.demo) expect(demo(item.slug)).not.toMatch(MAKES);
    }
    expect(read("ui/art-search.ts")).toContain('SEARCH_ART: string = ""');
    expect(read("ui/icons.tsx")).toContain("M8.4 12.2l2.4 2.4 4.8-5.1");
  });
});
