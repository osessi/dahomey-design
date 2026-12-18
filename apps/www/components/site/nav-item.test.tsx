import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { contrastRatio } from "@/lib/theme/contrast";
import { PRESET_IDS } from "@/lib/theme/presets";
import { SilverBadge } from "./nav-item";

const css = readFileSync(join(__dirname, "../../styles/tokens.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

/** Resolved value of `--name` for a mode and preset, following one level of var(). */
function token(name: string, mode: "dark" | "light", preset: string): string {
  const rules = [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)].map(([, sel, body]) => ({ sel: sel.trim(), body }));
  let value: string | undefined;
  for (const { sel, body } of rules) {
    const applies =
      (mode === "dark" && sel.includes('[data-theme="dark"]') && !sel.includes("data-preset")) ||
      (mode === "light" && sel === '[data-theme="light"]') ||
      sel === `[data-preset="${preset}"]` ||
      (mode === "light" && sel === `[data-theme="light"][data-preset="${preset}"]`);
    if (!applies) continue;
    const m = body.match(new RegExp(`${name}:\\s*([^;]+);`));
    if (m) value = m[1].trim();
  }
  if (!value) throw new Error(`${name} not found`);
  const ref = value.match(/^var\((--[\w-]+)\)$/);
  return ref ? token(ref[1], mode, preset) : value;
}

describe("SilverBadge", () => {
  it("writes every label in the foreground colour, the primary only as a dot", () => {
    for (const kind of ["new", "pro", "soon"] as const) {
      const html = renderToStaticMarkup(<SilverBadge kind={kind} />);
      expect(html).toContain("text-foreground");
      expect(html).not.toContain("text-primary");
      expect(html.includes("bg-primary")).toBe(kind !== "pro");
    }
  });

  it("keeps the label at 4.5:1 on its surface for the 10 themes in both modes", () => {
    for (const preset of PRESET_IDS) {
      for (const mode of ["dark", "light"] as const) {
        const ratio = contrastRatio(token("--foreground", mode, preset), token("--surface-2", mode, preset));
        expect(ratio, `${preset} ${mode}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});
