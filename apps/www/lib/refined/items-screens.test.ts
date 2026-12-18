import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import registry from "../../registry-refined.json";
import { PRIVATE_NAMES } from "@/lib/test/private-names";
import { REFINED_ITEMS, REFINED_SECTIONS } from "./items";
import { SCREEN_ITEMS, SCREEN_SHOWCASE } from "./items-screens";

const mine = new Set(SCREEN_ITEMS.map((i) => i.slug));
const entries = registry.items.filter((i) => mine.has(i.name));
const shipped = [...new Set(entries.flatMap((i) => i.files.map((f) => f.path)))];

describe("Details and app screens of the showcase", () => {
  it("are all in the family list and in registry-refined.json, once", () => {
    for (const slug of mine) expect(REFINED_ITEMS.filter((i) => i.slug === slug), slug).toHaveLength(1);
    expect(entries.map((i) => i.name).sort()).toEqual([...mine].sort());
  });

  it("sit in the two sections that the catalogue shows, each with live demos of its own items", () => {
    for (const id of ["details", "ecrans"]) {
      expect(REFINED_SECTIONS.map((s) => s.id)).toContain(id);
      const show = SCREEN_SHOWCASE[id];
      expect(show.slugs.length).toBeGreaterThan(0);
      for (const slug of show.slugs) expect(SCREEN_ITEMS.find((i) => i.slug === slug)?.section, slug).toBe(id);
    }
    for (const item of SCREEN_ITEMS) expect(["details", "ecrans"]).toContain(item.section);
  });

  it("have a demo for every item", () => {
    const demos = readFileSync("components/refined/screen-demos.tsx", "utf8");
    for (const slug of mine) {
      expect(demos, slug).toContain(`case "${slug}":`);
      expect(demos, slug).toMatch(new RegExp(`"?${slug}"?: \\d+`));
    }
  });

  it("name no private project anywhere: shipped code, registry, docs and demos", () => {
    const texts = [...shipped, "lib/refined/items-screens.ts", "components/refined/screen-demos.tsx"].map((p) => [p, readFileSync(p, "utf8")] as const);
    texts.push(["registry entries", JSON.stringify(entries)]);
    for (const [path, text] of texts) expect(PRIVATE_NAMES.test(text), path).toBe(false);
  });

  it("ship no glass, glow or decorative gradient", () => {
    for (const path of shipped) {
      const source = readFileSync(path, "utf8");
      expect(source, path).not.toMatch(/backdrop-blur|backdrop-filter|gradient|drop-shadow|glow|blur-\[|filter:\s*blur/i);
    }
  });

  it("respect reduced motion wherever something moves on its own", () => {
    for (const path of shipped.filter((p) => !/refined-ui|screens-core/.test(p))) {
      const source = readFileSync(path, "utf8");
      const moves = /function tick|<animate|\.animate\?\.|animate-spin|transition-/.test(source);
      if (moves) expect(source, path).toMatch(/useReducedMotionPref|motion-reduce:/);
    }
  });
});
