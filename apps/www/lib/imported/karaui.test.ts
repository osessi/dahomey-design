import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/karaui.curation.json";
import { mapKaraTokens } from "../../../../scripts/import-registry/sources/karaui.mjs";
import beui from "./beui/meta.json";
import meta from "./karaui/meta.json";
import registry from "../../registry-karaui.json";

describe("karaUI import", () => {
  it("maps karaUI's chart and violet tokens onto Dahomey's brand colours", () => {
    expect(mapKaraTokens("bg-chart-1 text-chart-3 fill-violet")).toBe("bg-primary text-brand-3 fill-brand-2");
    expect(mapKaraTokens("color: var(--chart-2); background: var(--color-violet)")).toBe("color: var(--brand-2); background: var(--brand-2)");
  });

  it("lists only what karaUI adds to beUI, each with a French title and its preview scene", () => {
    expect(meta.count).toBe(meta.items.length);
    const beuiSlugs = new Set(beui.items.map((i) => i.slug));
    for (const item of meta.items) {
      expect(beuiSlugs.has(item.slug)).toBe(false);
      expect(item.demo).toBe(true);
      expect(item.files.some((f) => f.startsWith("previews/"))).toBe(true);
      expect((curation.fr as Record<string, string[]>)[item.slug]?.[0]).toBe(item.title);
    }
    expect(meta.items.find((i) => i.slug === "inbox-app")?.title).toBe("Messagerie avec balayage");
  });

  it("credits both beUI and karaUI and ships no lib/utils copy", () => {
    for (const item of registry.items) {
      expect(item.meta.licence).toContain("Saurabh Chauhan (beUI, original work)");
      expect(item.meta.licence).toContain("kara (karaUI)");
      expect(item.files.some((f) => f.path.endsWith("/lib/utils.ts"))).toBe(false);
    }
  });
});
