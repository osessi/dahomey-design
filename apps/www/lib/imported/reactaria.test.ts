import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/reactaria.curation.json";
import registry from "../../registry-reactaria.json";
import meta from "./reactaria/meta.json";

const www = join(__dirname, "../..");
const dir = join(www, "registry/dahomey/reactaria");
const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
const files = walk(dir);
const demos = walk(join(www, "components/imported/demos/reactaria"));

describe("React Aria import", () => {
  it("lists only what Dahomey lacks, each with a French title, its demo and a usage sub-section", () => {
    expect(meta.items.map((i) => i.slug).sort()).toEqual(["auto-token-field", "fiscal-calendar", "photo-library", "range-calendar", "swipeable-tabs"]);
    for (const item of meta.items) {
      expect((curation.fr as Record<string, string[]>)[item.slug]?.[0]).toBe(item.title);
      expect(item.demo).toBe(true);
      expect(item.usage).toBeTruthy();
    }
    // The starter's primitives install with them but are not listed.
    const listed = new Set(meta.items.map((i) => i.name));
    expect(registry.items.filter((i) => !listed.has(i.name)).map((i) => i.name)).toContain("ra-calendar");
  });

  it("keeps the Apache-2.0 notice in every file and the licence and NOTICE in THIRD_PARTY.md", () => {
    for (const f of files.filter((p) => /\.(tsx?|css)$/.test(p))) {
      const code = readFileSync(f, "utf8");
      expect(code).toContain("Copyright 2019 Adobe. Apache-2.0 licence.");
      expect(code).toContain("Adapted for Dahomey Design");
    }
    for (const item of registry.items) expect(item.meta.licence).toBe("Apache-2.0, Copyright 2019 Adobe");
    const thirdParty = readFileSync(join(www, "../../THIRD_PARTY.md"), "utf8");
    expect(thirdParty).toContain("<!-- import-registry:reactaria -->");
    expect(thirdParty).toContain("NOTICE.txt (adobe/react-spectrum)");
    expect(thirdParty).toContain("Apache License\n                           Version 2.0, January 2004");
  });

  it("speaks Dahomey's tokens: no Tailwind palette, no dark: pairs, no glass or shadow on the popover", () => {
    for (const f of files.filter((p) => p.endsWith(".tsx"))) {
      const code = readFileSync(f, "utf8");
      expect(code).not.toMatch(/\b(?:bg|text|border|outline|ring)-(?:blue|neutral|gray|zinc|red)-\d{2,3}\b/);
      expect(code).not.toMatch(/\sdark:/);
      expect(code).not.toMatch(/backdrop-blur|shadow-2xl/);
      expect(code).not.toMatch(/from ['"]tailwind-variants['"]/);
    }
  });

  it("scopes the photo library's CSS and paints it with Dahomey's tokens and pictures", () => {
    const css = files.filter((p) => p.includes("photo-library") && p.endsWith(".css")).map((p) => readFileSync(p, "utf8")).join("\n");
    expect(css).not.toMatch(/light-dark\(|dodgerblue|\.app\b|\.sidebar\b|\.toolbar\b/);
    const photos = JSON.parse(readFileSync(join(dir, "photo-library/photos.json"), "utf8")) as { urls: { small: string } }[];
    expect(photos.length).toBe(curation.photos.length);
    for (const p of photos) expect(existsSync(join(www, "public", p.urls.small))).toBe(true);
    expect(JSON.stringify(photos)).not.toMatch(/unsplash/);
  });

  it("opens and closes a photo with a plain state update where View Transitions are missing or motion is reduced", () => {
    for (const name of ["photo-grid.tsx", "photo-detail.tsx"]) {
      const code = readFileSync(join(dir, "photo-library", name), "utf8");
      const guard = code.indexOf("typeof document.startViewTransition !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches");
      expect(guard).toBeGreaterThan(-1);
      expect(guard).toBeLessThan(code.indexOf(".startViewTransition("));
    }
  });

  it("shows no Adobe branding in its visible copy", () => {
    for (const f of [...demos, ...files.filter((p) => /photo-library\/.*\.tsx$|swipeable-tabs/.test(p))]) {
      const visible = readFileSync(f, "utf8").replace(/\/\*\*[\s\S]*?\*\//, "");
      expect(visible).not.toMatch(/Adobe|React Aria Photos|Spectrum/);
    }
  });
});
