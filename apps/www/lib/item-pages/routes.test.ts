import { describe, expect, it, vi } from "vitest";
import { ITEM_PAGE_FAMILIES, itemPageSlugs, type ItemPageFamilyId } from "./families";

// The item pages themselves: their generateStaticParams, as Next calls them per language.
const PAGES: Record<ItemPageFamilyId, () => Promise<{ generateStaticParams: (a: { params: { locale: string } }) => { slug: string }[] }>> = {
  blocs: () => import("@/app/[locale]/blocs/[slug]/page"),
  illustrations: () => import("@/app/[locale]/illustrations/[slug]/page"),
  mascottes: () => import("@/app/[locale]/mascottes/[slug]/page"),
  "3d": () => import("@/app/[locale]/3d/[slug]/page"),
  isometriques: () => import("@/app/[locale]/isometriques/[slug]/page"),
  sons: () => import("@/app/[locale]/sons/[slug]/page"),
  "signes-du-fa": () => import("@/app/[locale]/signes-du-fa/[slug]/page"),
  bots: () => import("@/app/[locale]/bots/[slug]/page"),
};

describe("item page routes", () => {
  for (const family of ITEM_PAGE_FAMILIES) {
    it(`${family.base}/[slug]: French prerenders every item, a language left to render on demand keeps one`, async () => {
      const page = await PAGES[family.id]();
      const all = itemPageSlugs(family.id);
      expect(page.generateStaticParams({ params: { locale: "fr" } })).toEqual(all);
      expect(page.generateStaticParams({ params: { locale: "de" } })).toEqual(all.slice(0, 1));
    }, 60000);
  }

  it("prerender every item in the languages NEXT_PUBLIC_PRERENDER_LOCALES names, as the deployment does", async () => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_PRERENDER_LOCALES", "en");
    try {
      const page = await import("@/app/[locale]/signes-du-fa/[slug]/page");
      expect(page.generateStaticParams({ params: { locale: "en" } })).toHaveLength(256);
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  }, 60000);
});
