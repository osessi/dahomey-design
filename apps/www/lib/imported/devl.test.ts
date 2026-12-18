import { describe, expect, it } from "vitest";
import { addThemeHues, flattenGradients, flattenSvgGradients, mapShapes, mapTokens } from "../../../../scripts/import-registry/sources/devl.mjs";
import { tidyClassStrings } from "../../../../scripts/import-registry/lib/theme.mjs";
import meta from "./devl/meta.json";

describe("devl import transforms", () => {
  it("maps coss's status tokens onto Dahomey's, the readable ones mixed towards the text colour", () => {
    expect(mapTokens("bg-success/10 text-success-foreground hover:bg-warning")).toBe(
      "bg-brand-3/10 text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))] hover:bg-primary",
    );
    expect(mapTokens("fill: var(--info)")).toBe("fill: var(--brand-2)");
    expect(mapTokens("bg-chart-2 bg-sidebar")).toBe("bg-brand-2 bg-surface-1");
  });

  it("keeps radii to 12, drops shadows, glows and glass, and fills a bordered card by tint alone", () => {
    expect(mapShapes('className="rounded-2xl border bg-card p-4 shadow-xs/5"')).toBe('className="rounded-xl bg-card p-4"');
    expect(tidyClassStrings(mapShapes('className="size-2 shadow-[0_0_6px_currentColor] backdrop-blur-sm"'))).toBe('className="size-2"');
    // A hairline ring drawn with a shadow stays.
    expect(mapShapes('className="shadow-[0_0_0_1px_var(--background)]"')).toBe('className="shadow-[0_0_0_1px_var(--background)]"');
  });

  it("turns gradient fills into a flat tint of their first colour", () => {
    expect(flattenGradients('className="bg-linear-to-br from-violet-500 to-fuchsia-500 p-4"')).toBe('className="p-4 bg-violet-500"');
    expect(flattenGradients('const hues = { sky: "from-sky-400 via-sky-500 to-blue-700" }')).toBe('const hues = { sky: "bg-sky-400" }');
  });

  it("flattens SVG linear gradients and removes radial glows", () => {
    const linear = '<linearGradient id="a"><stop offset="0" stopColor="red" stopOpacity={0.4} /><stop offset="1" stopColor="red" stopOpacity={0} /></linearGradient>';
    expect(flattenSvgGradients(linear)).toBe('<linearGradient id="a"><stop offset="0" stopColor="red" stopOpacity={0.4} /><stop offset="1" stopColor="red" stopOpacity={0.4} /></linearGradient>');
    const radial = '<radialGradient id="g"><stop offset="0" stopColor="gold" stopOpacity={0.6} /><stop offset="1" stopColor="gold" /></radialGradient>';
    expect(flattenSvgGradients(radial)).not.toMatch(/stopOpacity=\{0\.6\}/);
    expect(flattenSvgGradients(radial).match(/stopOpacity=\{0\}/g)).toHaveLength(2);
  });

  it("gives every themeable illustration Dahomey's theme colours as hues", () => {
    const code = 'export type XHue = "sky" | "rose";\n\nconst hues: Record<XHue, string> = {\n  sky: "[--hue:var(--color-sky-500)] [--hue-deep:var(--color-sky-700)]",\n  rose: "x",\n};';
    const out = addThemeHues(code);
    expect(out).toContain('export type XHue = "sky" | "rose" | "primary" | "brand-2" | "brand-3";');
    expect(out).toContain('"primary": "[--hue:var(--primary)] [--hue-deep:color-mix(in_oklab,var(--primary),black_30%)]",');
  });

  it("imports every kept item with a French title and its demo as a second file", () => {
    expect(meta.count).toBe(meta.items.length);
    for (const item of meta.items) {
      expect(item.files).toContain(`${item.slug}/demo.tsx`);
      expect(item.demo).toBe(true);
    }
    expect(meta.items.find((i) => i.slug === "desk-bot")?.title).toBe("Petit robot de bureau");
  });
});
