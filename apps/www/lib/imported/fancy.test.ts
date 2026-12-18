import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/fancy.curation.json";
import registry from "../../registry-fancy.json";
import meta from "./fancy/meta.json";

const www = join(__dirname, "../..");
const read = (rel: string) => readFileSync(join(www, "registry/dahomey/fancy", rel), "utf8");
const include = curation.include as Record<string, { category: string; fr: string[] }>;

describe("Fancy Components import", () => {
  it("lists only the curated components, each with its demo, a French title and a usage sub-section", () => {
    expect(meta.count).toBe(meta.items.length);
    expect(meta.items.map((i) => i.slug).sort()).toEqual(Object.keys(include).sort());
    for (const item of meta.items) {
      expect(item.demo).toBe(true);
      expect(item.files.some((f) => f.startsWith("examples/"))).toBe(true);
      expect(item.title).toBe(include[item.slug].fr[0]);
      expect(item.usage).toBeTruthy();
    }
  });

  it("credits Daniel Petho's MIT licence on every item and file", () => {
    for (const item of registry.items) {
      expect(item.meta.licence).toBe("MIT, Copyright (c) 2024 Daniel Petho");
      for (const f of item.files) expect(read(f.path.replace("registry/dahomey/fancy/", ""))).toContain("Copyright (c) 2024 Daniel Petho");
    }
  });

  it("adds no package beyond motion, and no stock media, brand name or smooth-scroll library", () => {
    const deps = new Set(registry.items.flatMap((i) => ("dependencies" in i ? (i.dependencies as string[]) : [])));
    expect([...deps]).toEqual(["motion"]);
    const code = meta.items.flatMap((i) => i.files).map(read).join("\n");
    expect(code).not.toMatch(/unsplash|cosmos\.so|aiscribbles|instagram\.com|from "uuid"|from "lenis"/);
    expect(code).not.toMatch(/FANCYCOMPONENTS\.DEV|FANCY COMPONENTS/);
    expect(code).not.toMatch(/font-(?:overused-grotesk|calendas|cotham|azeret-mono|tiny5)|primary-(?:blue|red|orange|pink)/);
    expect(code).not.toMatch(/shadow-2xl/);
  });

  it("keeps the components' code and only translates the demos' copy", () => {
    expect(read("examples/text/vertical-cut-reveal-demo.tsx")).toContain("SALUT 👋, L'AMI !");
    expect(read("examples/blocks/screensaver-demo.tsx")).toContain("page introuvable");
    expect(read("background/pixel-trail.tsx")).toContain("useRef(useId())");
  });
});
