import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/davinciui.curation.json";
import registry from "../../registry-davinciui.json";
import meta from "./davinciui/meta.json";

const www = join(__dirname, "../..");
const include = curation.include as Record<string, { category: string; fr: string[] }>;

describe("DavinciUI import", () => {
  it("lists only the curated components, each with a demo, a French title and a usage sub-section", () => {
    expect(meta.items.map((i) => i.slug).sort()).toEqual(Object.keys(include).sort());
    for (const item of meta.items) {
      expect(item.demo).toBe(true);
      expect(item.title).toBe(include[item.slug].fr[0]);
      expect(item.usage).toBeTruthy();
    }
  });

  it("credits Manthan Sorkhade's MIT licence and adds no new package (motion, three, lucide and the site's utilities only)", () => {
    const allowed = new Set(["motion", "three", "lucide-react", "clsx", "tailwind-merge"]);
    for (const item of registry.items) {
      expect(item.meta.licence).toBe("MIT, Copyright (c) 2026 Manthan Sorkhade");
      for (const dep of "dependencies" in item ? (item.dependencies ?? []) : []) expect(allowed.has(dep)).toBe(true);
      for (const f of item.files) expect(readFileSync(join(www, f.path), "utf8")).toContain("Copyright (c) 2026 Manthan Sorkhade");
    }
  });

  it("never lists the forbidden effects, gsap or the registry-only aliases", () => {
    const out = ["gsap-text", "liquid-chrome", "pixel-flow", "silk-aurora", "tubes-cursor", "glitch-shred-preloader", "liquid-chrome-button", "preloader-pro", "premium-preloader", "editorial-curtain-preloader"];
    for (const slug of out) expect(meta.items.some((i) => i.slug === slug)).toBe(false);
  });

  it("files the preloaders under their own sub-section and the glass dock under glass", () => {
    for (const item of meta.items) {
      if (item.category === "prechargements") expect(item.usage).toBe("ch-prechargements");
      if (item.category === "verre") expect(item.usage).toBe("a-verre");
    }
    expect(meta.items.filter((i) => i.usage === "ch-prechargements")).toHaveLength(7);
  });

  it("lets every preloader run without locking the page in its preview", () => {
    for (const slug of ["staircase-preloader", "geometric-preloader", "pixel-preloader"]) {
      expect(readFileSync(join(www, `registry/dahomey/davinciui/${slug}.tsx`), "utf8")).toContain("lockScroll = true");
      expect(readFileSync(join(www, `components/imported/demos/davinciui/${slug}.tsx`), "utf8")).toContain("lockScroll={false}");
    }
  });

  it("paints the nudge rings with Dahomey's brand colours and the demos with Dahomey media", () => {
    const nudge = readFileSync(join(www, "registry/dahomey/davinciui/nudge-button.tsx"), "utf8");
    expect(nudge).toContain('outer: "var(--primary)"');
    expect(nudge).not.toMatch(/#1F44E5|BUY NUDGE/);
    const demos = ["text-video-mask", "crumpled-paper-reveal", "geometric-trail-cursor", "cms-media-bento", "masked-arc-preloader", "glass-scene-dock"].map((s) => readFileSync(join(www, `components/imported/demos/davinciui/${s}.tsx`), "utf8").replace(/\/\*\*[\s\S]*?\*\//, "")).join("\n");
    expect(demos).toContain("/demo-media/");
    expect(demos).not.toMatch(/DAVINCI|https?:\/\//);
  });
});
