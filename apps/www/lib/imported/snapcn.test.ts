import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { dahomeyTheme, localFonts, neutralWords, noCdnFonts, swapMedia } from "../../../../scripts/import-registry/sources/snapcn.mjs";
import curation from "../../../../scripts/import-registry/sources/snapcn.curation.json";
import meta from "./snapcn/meta.json";
import registry from "../../registry-snapcn.json";
import pkg from "../../package.json";

const www = join(__dirname, "../..");
const REMOTION = /^(remotion|@remotion\/)/;

describe("snapcn import", () => {
  it("only snapcn items depend on Remotion, in every Dahomey registry", () => {
    for (const file of readdirSync(www).filter((f) => /^registry(-[\w-]+)?\.json$/.test(f))) {
      const items: { name: string; dependencies?: string[] }[] = JSON.parse(readFileSync(join(www, file), "utf8")).items ?? [];
      for (const item of items) {
        if ((item.dependencies ?? []).some((d) => REMOTION.test(d))) expect(`${file}: ${item.name}`).toMatch(/^registry-snapcn\.json: snapcn-/);
      }
    }
    // The site plays the compositions in the in-browser Player only: no renderer, bundler or Lambda package.
    const deps = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }).filter((d) => REMOTION.test(d)).sort();
    expect(deps).toEqual(["@remotion/player", "remotion"]);
  });

  it("imports Remotion only from snapcn files and its preview demos", () => {
    const walk = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (["node_modules", ".next", "public"].includes(e.name) ? [] : walk(join(dir, e.name))) : /\.(tsx?|mjs)$/.test(e.name) ? [join(dir, e.name)] : []));
    const users = [...walk(join(www, "registry")), ...walk(join(www, "components")), ...walk(join(www, "lib")), ...walk(join(www, "app"))]
      .filter((f) => /from\s+["'](remotion|@remotion\/[\w-]+)["']/.test(readFileSync(f, "utf8")))
      .map((f) => f.slice(www.length + 1));
    expect(users.length).toBeGreaterThan(0);
    for (const f of users) expect(f).toMatch(/^(registry\/dahomey\/snapcn\/|components\/imported\/demos\/snapcn\/)/);
  });

  it("never fetches fonts from Google or a CDN, and never ships snapcn's hosted media", () => {
    expect(localFonts('import { loadFont as loadSans } from "@remotion/google-fonts/Inter";')).toBe('import { loadFont as loadSans } from "@/lib/local-fonts";');
    expect(localFonts('import { loadFont } from "@remotion/google-fonts/GeistMono";')).toBe('import { loadMonoFont } from "@/lib/local-fonts";');
    expect(noCdnFonts('const FACE_URL =\n  "https://cdn.jsdelivr.net/npm/x.woff2";')).toContain('const FACE_URL: string = "";');
    expect(swapMedia('"https://media.snapcn.dev/demos/a.mp4"')).toBe('"/demo-media/video/ganvie.mp4"');
    expect(swapMedia('"https://snapcn.dev/logo/snapcn-white.png"')).toBe('"/brand/ifa-96.png"');
    expect(swapMedia('"https://snapcn.dev/showcase-assets/x.jpg"')).toMatch(/^"\/demo-media\/photos\/[\w-]+\.webp"$/);
    expect(neutralWords("X/Twitter, AirPods Connected")).toBe("réseau social, Casque connecté");
    for (const item of registry.items) {
      for (const file of item.files) {
        const code = readFileSync(join(www, file.path), "utf8");
        expect(code, file.path).not.toMatch(/@remotion\/google-fonts"|cdn\.jsdelivr\.net\/npm\/@fontsource|media\.snapcn\.dev\/[^"`]*\.(mp4|webp|jpe?g|png)|snapcn\.dev\/(showcase-assets|logo)\//);
      }
    }
  });

  it("sets the core theme to Dahomey's palette, dark and light", () => {
    const keys = ["background", "foreground", "card", "cardForeground", "popover", "popoverForeground", "primary", "primaryForeground", "secondary", "secondaryForeground", "muted", "mutedForeground", "accent", "accentForeground", "destructive", "destructiveForeground", "border", "input", "ring"];
    const theme = (name: string) => `export const ${name}: SnapCnTheme = {\n${keys.map((k) => `  ${k}: "#1d6bff",`).join("\n")}\n  radius: 10,\n};`;
    const full = `${theme("defaultLightTheme")}\n${theme("defaultDarkTheme")}`;
    const out = dahomeyTheme(full);
    expect(out).toContain('background: "#f8f8f5"');
    expect(out).toContain('background: "#0d0e0b"');
    expect(out).toContain('primary: "#c4521a"');
    expect(out).not.toContain("#1d6bff");
    expect(out).toContain("radius: 12,");
  });

  it("lists only free items, each with a French title, its demo and a usage sub-section", () => {
    expect(meta.count).toBe(meta.items.length);
    const items = curation.items as Record<string, { title: string; unlisted?: string }>;
    for (const item of meta.items) {
      expect(items[item.slug]?.title).toBe(item.title);
      expect(item.demo).toBe(true);
      expect(item.usage).toBeTruthy();
    }
    expect(registry.items.every((i) => i.name.startsWith("snapcn-"))).toBe(true);
    // Excluded for forbidden effects or brands: not listed, not installable.
    for (const slug of ["pulsing-border", "title-sweep", "orb-swarm", "follower-rush", "logo-drift"]) {
      expect(meta.items.some((i) => i.slug === slug)).toBe(false);
      expect(registry.items.some((i) => i.name === `snapcn-${slug}`)).toBe(false);
    }
  });
});
