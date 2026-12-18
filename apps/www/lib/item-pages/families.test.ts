import { describe, expect, it, vi } from "vitest";

// The MDX collection only exists in a Next build.
vi.mock("@/lib/source", () => ({ source: { getPages: () => [] } }));
import sitemap from "@/app/sitemap";
import { BLOCKS } from "@/lib/blocks/catalog";
import { CURATED_BOTS } from "@/lib/bots/curated";
import { SIGNS } from "@/lib/fa-signs/catalogue";
import { ENTRIES } from "@/lib/illustrations/entries";
import { FIGURES } from "@/lib/isometric/catalogue";
import { MASCOTS } from "@/lib/mascots/catalog";
import { MODELS } from "@/lib/model-3d/catalog";
import { itemPageIndexes } from "@/lib/site/search-index";
import { SITE_URL } from "@/lib/site/install";
import { readSoundIndex } from "@/lib/sounds/server";
import { ITEM_PAGE_FAMILIES, itemPageFamily, itemPageNeighbours, itemPagePaths, itemPageSlugs, type ItemPageFamilyId } from "./families";
import { botHref, faHref, toSlug } from "./hrefs";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

describe("item pages", () => {
  const expected: Record<ItemPageFamilyId, number> = {
    blocs: BLOCKS.length,
    illustrations: ENTRIES.length,
    mascottes: MASCOTS.length,
    "3d": MODELS.length,
    isometriques: FIGURES.length,
    sons: readSoundIndex()?.total ?? -1,
    "signes-du-fa": SIGNS.length,
    bots: CURATED_BOTS.length,
  };

  for (const family of ITEM_PAGE_FAMILIES) {
    it(`${family.id}: one page per item, at a unique, URL-safe slug under ${family.base}`, () => {
      const entries = family.entries();
      expect(entries.length).toBe(expected[family.id]);
      expect(entries.length).toBeGreaterThan(0);
      // Over ~1500 items a family takes a side panel instead (icons, logos, flags): build cost.
      expect(entries.length).toBeLessThanOrEqual(1500);
      expect(new Set(entries.map((e) => e.slug)).size).toBe(entries.length);
      for (const e of entries) {
        expect(e.slug, e.title).toMatch(SLUG);
        expect(e.href).toBe(`${family.base}/${e.slug}`);
        expect(e.title.trim()).not.toBe("");
        expect(e.description.trim()).not.toBe("");
        expect(e.group.trim()).not.toBe("");
      }
    });

    it(`${family.id}: the [slug] route's params cover every item`, () => {
      expect(itemPageSlugs(family.id).map((p) => p.slug)).toEqual(family.entries().map((e) => e.slug));
    });

    it(`${family.id}: every item has its neighbours, in its own group`, () => {
      for (const e of family.entries()) {
        const around = itemPageNeighbours(family.id, e.slug)!;
        expect(around.entry.slug).toBe(e.slug);
        expect(around.related.some((r) => r.href === e.href)).toBe(false);
        expect(around.related.length).toBe(Math.min(8, around.groupSize - 1));
        expect(around.siblings.some((s) => s.href === e.href)).toBe(true);
        expect(around.siblings.length).toBeLessThanOrEqual(40);
        const hrefs = new Set(family.entries().map((x) => x.href));
        for (const link of [around.prev, around.next, ...around.related, ...around.siblings]) expect(hrefs.has(link.href)).toBe(true);
      }
      expect(itemPageNeighbours(family.id, "no-such-item")).toBeNull();
    });
  }

  it("add one page per item of the eight families, per prerendered language", () => {
    expect(itemPagePaths().length).toBe(Object.values(expected).reduce((a, b) => a + b, 0));
  });

  it("are all in the sitemap, with their language versions", () => {
    const urls = new Set(sitemap().map((e) => e.url));
    for (const path of itemPagePaths()) expect(urls.has(`${SITE_URL}${path}`), path).toBe(true);
  });

  it("are all in the ⌘K search, under their catalogue", () => {
    const indexes = itemPageIndexes();
    expect(indexes).toHaveLength(itemPagePaths().length);
    const iso = indexes.find((i) => i.url === `/isometriques/${FIGURES[0].slug}`)!;
    expect(iso).toMatchObject({ title: FIGURES[0].title, breadcrumbs: ["Isométriques", expect.any(String)] });
  });

  it("name Fa signs and bots by ASCII slugs of their names", () => {
    expect(toSlug("Sènami")).toBe("senami");
    expect(botHref("Écho")).toBe("/bots/echo");
    expect(faHref("Tché-Gbe")).toBe("/signes-du-fa/tche-gbe");
    expect(itemPageFamily("signes-du-fa").entries()[0]).toMatchObject({ slug: "gbe-medji", group: "Signes principaux" });
  });
});
