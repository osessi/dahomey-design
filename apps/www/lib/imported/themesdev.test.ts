import { describe, expect, it } from "vitest";
import { pictureFor } from "../../../../scripts/import-registry/sources/themesdev.mjs";
import curation from "../../../../scripts/import-registry/sources/themesdev.curation.json";
import meta from "./themesdev/meta.json";
import registry from "../../registry-themesdev.json";

describe("themes.dev UI import", () => {
  it("swaps the demo photographs (hosted on themes.dev) for Dahomey's pictures", () => {
    expect(pictureFor("hero", "coast-line")).toBe("/demo-media/photos/cotonou-plage.webp");
    expect(pictureFor("testimonial", "face")).toMatch(/^\/demo-media\/avatars\/bot-/);
    expect(pictureFor("breadcrumb-trail", "softgels")).toMatch(/^\/demo-media\/produits\//);
    expect(pictureFor("post-grid", "garden")).toMatch(/^\/demo-media\/photos\//);
    for (const item of registry.items) for (const f of item.files) expect(f.path).not.toMatch(/themes\.dev/);
  });

  it("lists each item once with a French title and a usage sub-section", () => {
    expect(meta.count).toBe(meta.items.length);
    const fr: Record<string, string[]> = curation.fr;
    for (const item of meta.items) {
      expect(fr[item.slug]?.[0]).toBe(item.title);
      expect(item.usage).toBeTruthy();
    }
    // The two page templates install but are not listed twice.
    expect(meta.items.some((i) => i.slug === "free-home" || i.slug === "free-sign-in")).toBe(false);
    expect(registry.items.some((i) => i.name === "themesdev-free-home")).toBe(true);
  });

  it("uses Dahomey's primitives and carries only the shadcn/ui ones Dahomey does not ship", () => {
    expect(registry.items.every((i) => i.name.startsWith("themesdev-"))).toBe(true);
    const hero = registry.items.find((i) => i.name === "themesdev-hero");
    expect(hero?.registryDependencies?.some((d) => d.endsWith("/r/button.json"))).toBe(true);
    expect(meta.items.some((i) => ["button", "card", "tabs", "badge"].includes(i.slug))).toBe(false);
  });
});
