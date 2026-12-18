import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/odysseyui.curation.json";
import registry from "../../registry-odysseyui.json";
import meta from "./odysseyui/meta.json";

const www = join(__dirname, "../..");
const include = curation.include as Record<string, { category: string; fr: string[] }>;
const NOTICE = "No licence published by the author; imported with the owner's decision of 7 Dec 2026, author credited: Shr3kx (Odyssey UI), https://github.com/shr3kx/odysseyUI";
const slug = (name: string) => name.replace(/^components-(pricings|ai|primitives|texts|ui)-/, "");

describe("Odyssey UI import", () => {
  it("lists only the curated components, each with a demo, a French title and a usage sub-section", () => {
    expect(meta.items.map((i) => i.slug).sort()).toEqual(Object.keys(include).map(slug).sort());
    for (const item of meta.items) {
      expect(item.demo).toBe(true);
      const name = Object.keys(include).find((n) => slug(n) === item.slug)!;
      expect(item.title).toBe(include[name].fr[0]);
      expect(item.usage).toBeTruthy();
    }
  });

  it("credits the author with the no-licence notice, never an invented licence", () => {
    expect(meta.licence.spdx).toBe("none");
    for (const item of registry.items) {
      expect(item.meta.licence).toBe(NOTICE);
      for (const f of item.files) {
        const code = readFileSync(join(www, f.path), "utf8");
        expect(code).toContain(NOTICE);
        expect(code).not.toMatch(/MIT licence/);
      }
    }
  });

  it("uses lucide icons only, no Animate UI primitive and no brand or model name", () => {
    for (const item of registry.items) {
      for (const f of item.files) {
        const code = readFileSync(join(www, f.path), "utf8");
        expect(code).not.toMatch(/@hugeicons|shadow-lg|claude|gpt|gemini/i);
      }
      expect(item.name).not.toMatch(/^odyssey-(primitives|icons|hooks)-/);
    }
    const tree = readFileSync(join(www, "components/imported/demos/odysseyui/tree-filter.tsx"), "utf8");
    expect(tree).not.toMatch(/Elden|Witcher|Valorant|Halo|StarCraft/);
  });
});
