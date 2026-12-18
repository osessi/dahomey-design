import { describe, expect, it } from "vitest";
import { mapRegistryDependencies } from "../../../../scripts/import-registry/lib/deps.mjs";
import { addLicenceHeader } from "../../../../scripts/import-registry/lib/header.mjs";
import { buildLookup, placement, relPath, relativeSpecifier, rewriteImports } from "../../../../scripts/import-registry/lib/paths.mjs";
import { detectEffects, mapChartVars, mapCssVars, mapFonts, mapLiteralColors, mapTailwindColors, mapTheme } from "../../../../scripts/import-registry/lib/theme.mjs";

const HOME = "https://dahomey.example";

describe("paths", () => {
  it("moves a source file under its source folder, whatever the source's layout", () => {
    expect(relPath("components/ui/dot-pulse-loader.tsx")).toBe("dot-pulse-loader.tsx");
    expect(relPath("registry/new-york/ui/button.tsx")).toBe("button.tsx");
    expect(relPath("src/registry/blocks/card-info/card-info-1/index.tsx")).toBe("blocks/card-info/card-info-1/index.tsx");
    expect(relPath("components/remocn/soft-blur-in/index.tsx", { folder: "remocn" })).toBe("soft-blur-in/index.tsx");
    expect(relPath("./registry/core/accordion-latch/component.tsx")).toBe("core/accordion-latch/component.tsx");
  });

  it("places a file in the repository and in a project at the same relative path", () => {
    expect(placement("atomloader", "dot-pulse-loader.tsx")).toEqual({
      path: "registry/dahomey/atomloader/dot-pulse-loader.tsx",
      target: "@components/dahomey/atomloader/dot-pulse-loader.tsx",
      installed: "components/dahomey/atomloader/dot-pulse-loader.tsx",
    });
  });

  it("writes relative specifiers without code extensions or /index", () => {
    expect(relativeSpecifier("a/index.tsx", "a/timeline.ts")).toBe("./timeline");
    expect(relativeSpecifier("a/index.tsx", "lib/glide/index.ts")).toBe("../lib/glide");
    expect(relativeSpecifier("x.tsx", "x.css")).toBe("./x.css");
  });

  it("rewires imports between files of one source, by alias, registry path or relative path", () => {
    const files = [
      { path: "registry/remocn/soft-blur-in/index.tsx", target: "components/remocn/soft-blur-in/index.tsx", type: "registry:component", rel: "soft-blur-in/index.tsx" },
      { path: "registry/remocn/soft-blur-in/timeline.ts", target: "components/remocn/soft-blur-in/timeline.ts", type: "registry:component", rel: "soft-blur-in/timeline.ts" },
      { path: "registry/remocn/glide/index.ts", target: "components/remocn/glide/index.ts", type: "registry:lib", rel: "glide/index.ts" },
      { path: "registry/ui/accordion.tsx", type: "registry:ui", rel: "accordion.tsx" },
    ];
    const lookup = buildLookup(files);
    const code = [
      'import { glide } from "@/components/remocn/glide";',
      'import { t } from "./timeline";',
      'import { Accordion } from "@/components/ui/accordion";',
      'import { cn } from "@/lib/utils";',
      'import { Button } from "@/components/ui/button";',
      'import { motion } from "motion/react";',
      'const lazy = () => import("@/registry/remocn/glide/index");',
    ].join("\n");
    const { code: out, unresolved } = rewriteImports(code, {
      rel: "soft-blur-in/index.tsx",
      origin: "registry/remocn/soft-blur-in/index.tsx",
      lookup,
      externals: { "@/components/ui/button": "@/components/dahomey/button" },
    });
    expect(out).toContain('from "../glide"');
    expect(out).toContain('from "./timeline"');
    expect(out).toContain('from "../accordion"');
    expect(out).toContain('from "@/lib/utils"');
    expect(out).toContain('from "@/components/dahomey/button"');
    expect(out).toContain('from "motion/react"');
    expect(out).toContain('import("../glide")');
    expect(unresolved).toEqual([]);
  });

  it("reports aliases that name nothing it ships", () => {
    const { unresolved } = rewriteImports('import { useX } from "@/hooks/use-x";', { rel: "a.tsx", lookup: new Map() });
    expect(unresolved).toEqual(["@/hooks/use-x"]);
  });
});

describe("theme mapping", () => {
  it("maps neutral utilities to surfaces, ink and lines, and drops dark: colours", () => {
    expect(mapTailwindColors('className="bg-white text-zinc-900 border-zinc-200 dark:bg-zinc-900 dark:text-white"')).toBe(
      'className="bg-surface-1 text-foreground border-border  "',
    );
    expect(mapTailwindColors("bg-zinc-100 text-zinc-500 hover:bg-black/10")).toBe("bg-surface-2 text-muted-foreground hover:bg-foreground/10");
  });

  it("maps hues to the brand tokens, with tints at the light end", () => {
    expect(mapTailwindColors("bg-blue-500 text-violet-600 bg-emerald-50 ring-red-500/40")).toBe("bg-primary text-brand-2 bg-brand-3/10 ring-destructive/40");
    expect(mapTailwindColors("bg-blue-100/50")).toBe("bg-primary/8");
  });

  it("reads a dark-first source the other way round", () => {
    expect(mapTailwindColors("bg-black text-white", { scheme: "dark" })).toBe("bg-surface-1 text-foreground");
  });

  it("leaves non-colour utilities alone", () => {
    expect(mapTailwindColors("text-sm border-2 bg-cover shadow-lg ring-2 from-0%")).toBe("text-sm border-2 bg-cover shadow-lg ring-2 from-0%");
  });

  it("maps literal colours to CSS variables, keeps translucent black and white", () => {
    expect(mapLiteralColors('style={{ color: "#111111", background: "#3b82f6" }}')).toBe('style={{ color: "var(--foreground)", background: "var(--primary)" }}');
    expect(mapLiteralColors('fill="#8b5cf680"')).toBe('fill="color-mix(in srgb, var(--brand-2) 50%, transparent)"');
    expect(mapLiteralColors("boxShadow: '0 1px 2px rgba(0,0,0,0.2)'")).toBe("boxShadow: '0 1px 2px rgba(0,0,0,0.2)'");
    expect(mapLiteralColors('className="bg-[#0a0a0a] text-[#10b981]"')).toBe('className="bg-foreground text-brand-3"');
    expect(mapLiteralColors('<a href="#add">x</a> // e.g. "#3b82f6"')).toBe('<a href="#add">x</a> // e.g. "#3b82f6"');
  });

  it("replaces the source's fonts with Geist and Geist Mono", () => {
    expect(mapFonts("font-['Inter'] font-[JetBrains_Mono]")).toBe("font-sans font-mono");
    expect(mapFonts('fontFamily: "Fira Code, monospace"')).toBe('fontFamily: "var(--font-mono)"');
    expect(mapFonts("font-family: 'Satoshi', sans-serif;")).toBe("font-family: var(--font-sans);");
  });

  it("maps the source's CSS variables and the classes made from them", () => {
    expect(mapCssVars("color: var(--ns-accent); bg-ns-muted text-(--ns-accent)", { "--ns-accent": "--primary", "--ns-muted": "--muted-foreground" })).toBe(
      "color: var(--primary); bg-muted-foreground text-(--primary)",
    );
  });

  it("keeps literal colours in canvas code, which cannot read CSS variables", () => {
    const code = 'ctx.fillStyle = "#3b82f6";';
    expect(mapTheme(code)).toBe(code);
  });

  it("flags gradients, glows and glass instead of keeping them silently", () => {
    expect(detectEffects('className="bg-gradient-to-r from-primary to-brand-2"')).toEqual(["gradient"]);
    expect(detectEffects('className="shadow-[0_0_24px_var(--primary)]"')).toEqual(["glow"]);
    expect(detectEffects('className="backdrop-blur-md bg-background/60"')).toEqual(["glass"]);
    expect(detectEffects('// a linear-gradient( in a comment\nconst a = 1;')).toEqual([]);
  });
});

describe("registry dependencies", () => {
  const ourName = (n: string) => (["glide", "timeline", "lib-utils"].includes(n) ? `remocn-${n}` : null);

  it("points the source's own items at our copies, by absolute URL", () => {
    const { registryDependencies, internal } = mapRegistryDependencies(["@remocn/glide", "https://remocn.dev/r/timeline.json"], {
      homepage: HOME,
      ourName,
      namespace: "@remocn",
      sourceUrls: ["https://remocn.dev/r/"],
    });
    expect(registryDependencies).toEqual([`${HOME}/r/remocn-glide.json`, `${HOME}/r/remocn-timeline.json`]);
    expect(internal).toEqual(["glide", "timeline"]);
  });

  it("uses Dahomey's own button and card, moves their imports, drops utils, keeps other shadcn items", () => {
    const { registryDependencies, externals, shadcn } = mapRegistryDependencies(["button", "card", "utils", "popover"], { homepage: HOME, ourName });
    expect(registryDependencies).toEqual([`${HOME}/r/button.json`, `${HOME}/r/card.json`, "popover"]);
    expect(externals["@/components/ui/button"]).toBe("@/components/dahomey/button");
    expect(shadcn).toEqual(["popover"]);
  });
});

describe("licence header", () => {
  const info = { title: "Dot Pulse", source: { name: "AtomLoader", homepage: "https://atomloader.roothq.tech" }, licence: { spdx: "MIT", copyright: "Copyright (c) Himanshu Tamoli" } };

  it('keeps "use client" first and adds the notice once', () => {
    const once = addLicenceHeader('"use client";\n\nimport React from "react";\n', "a.tsx", info);
    expect(once.startsWith('"use client";\n\n/**\n * Dot Pulse, from AtomLoader')).toBe(true);
    expect(once).toContain("Copyright (c) Himanshu Tamoli. MIT licence.");
    expect(addLicenceHeader(once, "a.tsx", info)).toBe(once);
  });

  it("uses a CSS comment in stylesheets", () => {
    expect(addLicenceHeader(".a{}\n", "a.css", info).startsWith("/*\n * Dot Pulse")).toBe(true);
  });
});

describe("demo polish: colours that fell back to black", () => {
  it("maps shadcn chart series onto the brand colours, in order", () => {
    expect(mapChartVars('["var(--chart-1)", "var(--chart-2)", "var(--chart-3)"]')).toBe('["var(--brand-2)", "var(--brand-3)", "var(--primary)"]');
    expect(mapChartVars("var(--chart-4, var(--primary))")).toBe("var(--muted-foreground)");
    expect(mapChartVars('className="fill-chart-2 bg-chart-1/40"')).toBe('className="fill-brand-3 bg-brand-2/40"');
  });

  it("maps a computed chart variable through the same series", () => {
    const out = mapChartVars("const c = `var(--chart-${(i % 5) + 1}, var(--primary))`;");
    expect(out).not.toContain("--chart-");
    const i = 1; // eslint-disable-line @typescript-eslint/no-unused-vars -- read by the evaluated template
    expect(eval(out.replace("const c = ", ""))).toBe("var(--brand-3)");
  });

  it("maps Tailwind palette variables onto tokens", () => {
    expect(mapChartVars("color-mix(in_oklab,var(--color-red-500)_30%,transparent)")).toBe("color-mix(in_oklab,var(--destructive)_30%,transparent)");
    expect(mapChartVars("[--tb-wait:var(--color-amber-600)]")).toBe("[--tb-wait:var(--primary)]");
  });

  it("leaves numbers and colours named in prose alone", () => {
    expect(mapLiteralColors('"PR #128 merged", "Order #8825", "copper #c87533"')).toBe('"PR #128 merged", "Order #8825", "copper #c87533"');
    expect(mapLiteralColors('border: "1px solid #fff"')).toBe('border: "1px solid var(--background)"');
  });

  it("keeps the colours of SVG encoded as an image (CSS variables do not reach it)", () => {
    const code = "const P = `data:image/svg+xml,${encodeURIComponent('<svg><rect fill=\"#333\"/></svg>')}`;";
    expect(mapLiteralColors(code)).toBe(code);
  });
});
