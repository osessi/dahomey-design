import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import registry from "../../registry-refined.json";
import { PRIVATE_NAMES } from "@/lib/test/private-names";
import { REFINED_ITEMS, REFINED_SECTIONS } from "./items";
import { REFINED_ITEMS_2 } from "./items-2";

const mine = new Set(REFINED_ITEMS_2.map((i) => i.slug));
const entries = registry.items.filter((i) => mine.has(i.name));

describe("Showcase items, second batch", () => {
  it("is part of the family, once each, with a registry entry", () => {
    for (const i of REFINED_ITEMS_2) expect(REFINED_ITEMS.filter((r) => r.slug === i.slug)).toHaveLength(1);
    expect(entries.map((e) => e.name).sort()).toEqual([...mine].sort());
  });

  it("names no private project in shipped code, docs or demos", () => {
    const files = new Set(entries.flatMap((e) => e.files.map((f) => f.path)));
    files.add("components/refined/refined-demos-2.tsx");
    files.add("lib/refined/items-2.ts");
    for (const f of files) expect(readFileSync(f, "utf8"), f).not.toMatch(PRIVATE_NAMES);
    for (const e of entries) expect(JSON.stringify(e), e.name).not.toMatch(PRIVATE_NAMES);
  });

  it("declares lenis where it is imported", () => {
    for (const e of entries) {
      const uses = e.files.some((f) => /from "lenis"/.test(readFileSync(f.path, "utf8")));
      expect((e as { dependencies?: string[] }).dependencies?.includes("lenis") ?? false, e.name).toBe(uses);
    }
  });

  it("uses only real images that ship with the site", () => {
    const demos = readFileSync("components/refined/refined-demos-2.tsx", "utf8");
    expect(demos).not.toMatch(/unsplash|pexels|pixabay/i);
    const photos = [...demos.matchAll(/\$\{P\}\/([\w-]+\.webp)/g)].map((m) => `public/demo-media/photos/${m[1]}`);
    expect(photos.length).toBeGreaterThan(5);
    for (const p of photos) expect(existsSync(p), p).toBe(true);
  });

  it("gives every new section a place on the catalogue page", () => {
    // The page spreads SCREEN_SHOWCASE (items-screens.ts) into its own map.
    const page = readFileSync("app/[locale]/vitrine/page.tsx", "utf8") + readFileSync("lib/refined/items-screens.ts", "utf8").replace(/^\s*(\w+): \{\n\s*slugs:/gm, "$1: { slugs:");
    for (const s of REFINED_SECTIONS) expect(page, s.id).toMatch(new RegExp(`\\b${s.id}: \\{ slugs:`));
  });
});
