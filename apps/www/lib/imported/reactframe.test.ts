import { describe, expect, it } from "vitest";
import { alphaSuffixes, followMode, mapModeParts, pictureFor, stripShadows, tokenValue } from "../../../../scripts/import-registry/sources/reactframe-kit.mjs";
import curation from "../../../../scripts/import-registry/sources/reactframe.curation.json";
import meta from "./reactframe/meta.json";
import registry from "../../registry-reactframe.json";

describe("ReactFrame import", () => {
  it("maps each palette in its own scheme: the dark palette's near-black is the background", () => {
    const out = mapModeParts('const P = { dark: { bg: "#0A0A0A", text: "#F5F4F1", line: "rgba(255,255,255,0.1)" }, light: { bg: "#FAFAF8", text: "#0A0A0A", line: "rgba(10,10,10,0.1)" } };');
    expect(out).toContain('dark: { bg: "var(--background)", text: "var(--foreground)", line: "color-mix(in srgb, var(--foreground) 10%, transparent)" }');
    expect(out).toContain('light: { bg: "var(--background)", text: "var(--foreground)", line: "color-mix(in srgb, var(--foreground) 10%, transparent)" }');
    expect(tokenValue({ r: 251, g: 146, b: 60 }, "dark")).toBe("var(--primary)");
  });

  it("lets the theme prop follow the page's mode unless a project passes it", () => {
    const { code, used } = followMode('export function Card({ theme = "dark", size = theme === "dark" ? 2 : 1 }: Props) {\n  return null;\n}');
    expect(used).toBe(true);
    expect(code).toContain("theme: themeProp");
    expect(code).toContain('size = (themeProp ?? "dark") === "dark" ? 2 : 1');
    expect(code).toContain("const theme = useMode(themeProp);");
  });

  it("removes glows and keeps hairline rings; a hex alpha on a variable becomes color-mix", () => {
    expect(stripShadows('boxShadow: "0 0 0 1px #000, 0 20px 40px rgba(0,0,0,.4)"')).toBe('boxShadow: "0 0 0 1px #000"');
    expect(stripShadows('glow: "var(--primary)"')).toBe('glow: "transparent"');
    expect(alphaSuffixes("`${p.accent}22`")).toBe("`color-mix(in srgb, ${p.accent} 13.3%, transparent)`");
  });

  it("swaps demo photographs for Dahomey's pictures: products, people, places", () => {
    expect(pictureFor("/demo/minimal-watch.webp")).toBe("/demo-media/produits/watch.webp");
    expect(pictureFor("/demo/42.webp")).toMatch(/^\/demo-media\/avatars\/bot-/);
    expect(pictureFor("/demo/7.webp")).toMatch(/^\/demo-media\/photos\//);
  });

  it("lists only free items, each with a French title, filed by hand", () => {
    expect(meta.count).toBe(meta.items.length);
    const fr: Record<string, string[]> = curation.fr;
    for (const item of meta.items) {
      expect(fr[item.slug]?.[0]).toBe(item.title);
      expect(item.usage).toBeTruthy();
    }
    expect(registry.items.every((i) => i.name.startsWith("reactframe-"))).toBe(true);
    // Premium items are not in the public registry: none can be imported.
    expect(meta.items.some((i) => i.slug === "animated-stats")).toBe(false);
  });
});
