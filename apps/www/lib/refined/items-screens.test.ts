import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PRIVATE_NAMES } from "@/lib/test/private-names";
import registry from "../../registry-refined.json";
import { REFINED_ITEMS, REFINED_SECTIONS } from "./items";
import { REFINED_SCREEN_ITEMS } from "./items-screens";

/** Other names of earlier projects and of the code they borrowed, kept encoded like PRIVATE_NAMES. */
const MORE_NAMES = new RegExp(
  Buffer.from("dm9pY2VkZXNrfGVzY2ltfGFtYXpvbmV8bXkgP3BlcHN8c2xlZXAuP3RlbXBsZXxtYS4/dGVtcGxlfHRoZW1hdGVtcGxlfHdld2V8ZGFiaWJsYXxrb3N5c3xiaWxsaW5nc2RrfGRvZG9wYXltZW50c3xhY2V0ZXJuaXR5fGNoYXR3b290fDIxc3Q=", "base64").toString("utf8"),
  "i",
);

describe("Showcase items, second set", () => {
  const slugs = REFINED_SCREEN_ITEMS.map((i) => i.slug);
  const shipped = registry.items.filter((i) => slugs.includes(i.name));

  it("are part of the family, each in a section that exists", () => {
    for (const item of REFINED_SCREEN_ITEMS) {
      expect(REFINED_ITEMS).toContain(item);
      expect(REFINED_SECTIONS.map((s) => s.id)).toContain(item.section);
    }
    expect(shipped).toHaveLength(REFINED_SCREEN_ITEMS.length);
  });

  it("each have a demo", () => {
    const demos = readFileSync("components/refined/refined-demos-screens.tsx", "utf8");
    for (const slug of slugs) {
      expect(demos, slug).toContain(`case "${slug}":`);
      expect(demos, slug).toContain(`"${slug}": `);
    }
  });

  it("name no private project, in shipped files, demos, copy or registry text", () => {
    const texts = [
      ...shipped.flatMap((i) => i.files.map((f) => readFileSync(f.path, "utf8"))),
      ...shipped.map((i) => JSON.stringify(i)),
      readFileSync("components/refined/refined-demos-screens.tsx", "utf8"),
      JSON.stringify(REFINED_SCREEN_ITEMS),
    ];
    for (const text of texts) {
      expect(text).not.toMatch(PRIVATE_NAMES);
      expect(text).not.toMatch(MORE_NAMES);
    }
  });

  it("use no decorative effect the house style forbids", () => {
    for (const item of shipped)
      for (const f of item.files) {
        const src = readFileSync(f.path, "utf8");
        expect(src, f.path).not.toMatch(/gradient\(|backdrop-blur|backdrop-filter|drop-shadow-\[.*(--primary|--brand)/);
      }
  });

  it("use only real pictures from the site's own or CC0 media in the demos", () => {
    const demos = readFileSync("components/refined/refined-demos-screens.tsx", "utf8");
    expect(demos).not.toMatch(/unsplash|pexels|pixabay/i);
    for (const m of demos.matchAll(/["`](\/[^"`]+\.(?:webp|jpg|png|mp3|pdf))["`]/g)) expect(m[1]).toMatch(/^\/(demo-media|signature)\//);
  });
});
