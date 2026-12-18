import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { mapBjorkLiterals, neutralPeople } from "../../../../scripts/import-registry/sources/bjork-kit.mjs";
import { capRadii, dropInlineShadows, literalMotion } from "../../../../scripts/import-registry/sources/bjork.mjs";
import meta from "./bjork/meta.json";
import registry from "../../registry-bjork.json";

const read = (rel: string) => readFileSync(join(__dirname, "../../registry/dahomey/bjork", rel), "utf8");

describe("BJORK UI import transforms", () => {
  it("maps BJORK's literal class colours onto Dahomey's tokens by role", () => {
    expect(mapBjorkLiterals('"border-[#232323] bg-[#121212] text-[#ededed]/42"')).toBe('"border-[var(--border)] bg-[var(--card)] text-[var(--foreground)]/42"');
    expect(mapBjorkLiterals('"text-[#ec5c13] dark:bg-[#b84a12]"')).toBe('"text-[var(--primary)] dark:bg-[var(--primary)]"');
  });

  it("caps radii at 12px and draws no inline shadow or glow", () => {
    expect(capRadii('"rounded-[18px] rounded-t-[10px] rounded-[999px]"')).toBe('"rounded-[12px] rounded-t-[10px] rounded-[999px]"');
    expect(dropInlineShadows('{ boxShadow: "0 12px 24px -14px var(--primary)", hoverShadow: `x` }')).toBe('{ boxShadow: "none", hoverShadow: "none" }');
  });

  it("gives motion's Variants their literal types without touching type declarations", () => {
    const code = 'import { motion } from "framer-motion";\nexport type T = { type: "spring" };\nconst v = { transition: { type: "spring", ease: [0.2, 0, 0, 1] } };';
    expect(literalMotion(code)).toContain('type: "spring" as const, ease: [0.2, 0, 0, 1] as const');
    expect(literalMotion(code)).toContain('export type T = { type: "spring" };');
  });

  it("renames sample people to neutral French names, e-mail handles included", () => {
    expect(neutralPeople('name: "Emily Thompson", email: "emily.thompson@gmail.com"')).toBe('name: "Kodjo Agbeko", email: "kodjo.agbeko@example.com"');
  });
});

describe("BJORK UI catalogue", () => {
  it("lists every item with a French title and the scene it installs with", () => {
    expect(meta.count).toBe(meta.items.length);
    for (const item of meta.items) {
      expect(item.demo).toBe(true);
      expect(item.files.some((f) => f.startsWith("previews/"))).toBe(true);
      expect(item.title).not.toMatch(/^[A-Z][a-z]+ (chart|card|table|text)$/);
    }
    expect(meta.items.find((i) => i.slug === "cohort-retention")?.title).toBe("Tableau de rétention par cohorte");
  });

  it("runs on the site's packages: no next-themes, framer-motion or web-haptics", () => {
    for (const item of registry.items) {
      for (const dep of item.dependencies ?? []) expect(["next-themes", "framer-motion", "web-haptics"]).not.toContain(dep);
    }
    const code = registry.items.flatMap((i) => i.files.map((f) => read(f.path.replace("registry/dahomey/bjork/", "")))).join("\n");
    expect(code).not.toMatch(/from ["'](?:next-themes|framer-motion|web-haptics)/);
    expect(code).not.toMatch(/font-bjork-(?:alpha|display)/);
  });

  it("canvases read Dahomey's tokens at run time, and the BJORK tokens are defined from them", () => {
    const palette = read("_core/palette.ts");
    expect(palette).toContain('getPropertyValue(`--${name}`)');
    expect(palette).not.toMatch(/#ec5c13|#ec7d43/);
    const css = readFileSync(join(__dirname, "../../styles/bjork.css"), "utf8");
    expect(css).toContain("--bjork-accent: var(--primary);");
    expect(css).toContain("--bjork-shadow-surface: none;");
  });
});
