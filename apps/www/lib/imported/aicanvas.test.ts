import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { flattenEffects, readDarkTheme, swapIcons } from "../../../../scripts/import-registry/sources/aicanvas-shared.mjs";
import { COLOURS, mapTokensFile, splitDemos } from "../../../../scripts/import-registry/sources/andromeda.mjs";
import curation from "../../../../scripts/import-registry/sources/aicanvas.curation.json";
import andromeda from "./andromeda/meta.json";
import meta from "./aicanvas/meta.json";
import registry from "../../registry-aicanvas.json";
import andromedaRegistry from "../../registry-andromeda.json";

const read = (rel: string) => readFileSync(path.join(__dirname, "../../registry/dahomey", rel), "utf8");

describe("AI Canvas import", () => {
  it("swaps AI Canvas's Line icons for lucide-react, weight included", () => {
    const out = swapIcons(`import { Gear } from '@/app/_icons/icons/gear'\nimport type { IconProps } from '@/app/_icons/IconBase'\n<Gear weight="bold" />`);
    expect(out).toContain('import { Settings as Gear } from "lucide-react";');
    expect(out).toContain('import type { LucideProps as IconProps } from "lucide-react";');
    expect(out).toContain("strokeWidth={2.5}");
    expect(out).not.toContain("@/app/_icons");
  });

  it("reads Dahomey's dark mode attribute as well as a dark class", () => {
    const out = readDarkTheme("document.documentElement.classList.contains('dark'); obs.observe(el, { attributeFilter: ['class'] })");
    expect(out).toContain(`.matches('.dark, [data-theme="dark"]')`);
    expect(out).toContain("attributeFilter: ['class', 'data-theme']");
  });

  it("flattens decorative gradients and coloured glows, keeps fades and neutral depth", () => {
    expect(flattenEffects("bg: 'linear-gradient(135deg, #8B5CF6, #6D28D9)'")).toBe("bg: '#8B5CF6'");
    expect(flattenEffects("m: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 100%)'")).toContain("linear-gradient");
    expect(flattenEffects("boxShadow: '0 8px 32px rgba(139,92,246,0.5)'")).toBe("boxShadow: 'none'");
    expect(flattenEffects("boxShadow: '0 2px 8px rgba(0,0,0,0.3)'")).toBe("boxShadow: '0 2px 8px rgba(0,0,0,0.3)'");
    expect(flattenEffects("b: 'radial-gradient(circle, rgba(0,0,0,0.48) 1.3px, transparent 1.3px)'")).toContain("radial-gradient");
  });

  it("lists every kept item with a French title, its preview and no AI Canvas icon, brand or remote photo", () => {
    expect(meta.count).toBe(meta.items.length);
    for (const item of meta.items) {
      expect((curation.fr as Record<string, string[]>)[item.slug]?.[0]).toBe(item.title);
      expect(item.demo).toBe(true);
      const code = item.files.map((f) => read(`aicanvas/${f}`)).join("\n");
      expect(code).not.toMatch(/@\/app\/_icons|framer-motion|ik\.imagekit\.io|images\.unsplash\.com|Anthropic|Perplexity|ChatGPT|Jennifer/);
    }
    for (const slug of Object.keys(curation.duplicates)) expect(meta.items.some((i) => i.slug === slug)).toBe(false);
    expect(registry.items.every((i) => i.meta.licence === "MIT, Copyright (c) 2026 AI Canvas")).toBe(true);
  });

  it("lets only the sticker wall and the emoji jar depend on matter-js", () => {
    const users = [...registry.items, ...andromedaRegistry.items].filter((i) => ((i as { dependencies?: string[] }).dependencies ?? []).includes("matter-js")).map((i) => i.name).sort();
    expect(users).toEqual(["aicanvas-jar-of-emotions", "aicanvas-sticker-wall"]);
    for (const slug of ["jar-of-emotions", "sticker-wall"]) {
      const code = read(`aicanvas/${slug}.tsx`);
      // Client-only physics, paused off screen, still under reduced motion.
      expect(code).toMatch(/import\('matter-js'\)/);
      expect(code).toContain("IntersectionObserver");
      expect(code).toContain("prefersReducedMotion()");
      expect(code).toContain("Matter.Runner.stop");
    }
  });

  it("files glass pieces only in their own Verre sub-category", () => {
    for (const item of meta.items) {
      expect(item.slug.startsWith("glass-")).toBe(item.category === "verre");
      // Filed by usage: glass only in its dedicated sub-section.
      expect(item.usage === "a-verre").toBe(item.category === "verre");
    }
    expect(andromeda.items.some((i) => i.usage === "a-verre")).toBe(false);
  });
});

describe("Andromeda Legacy import", () => {
  it("maps the colour tokens onto Dahomey's theme variables", () => {
    const out = mapTokensFile("    accent: {\n      300:   '#0FCFB2',\n    },\n    text: {\n      primary:   '#F5F5F5',\n    },");
    expect(out).toContain(`300:   '${COLOURS.accent[300]}'`);
    expect(out).toContain("'var(--foreground)'");
    expect(read("andromeda/tokens.ts")).not.toMatch(/#0FCFB2|#2DD4BF/i);
  });

  it("splits the demo module into one demo per component, with only the imports it needs", () => {
    const demos = splitDemos(`'use client'\nimport { Bell } from 'lucide-react'\nimport { Gear } from 'lucide-react'\nimport { Button } from '../../../design-systems/andromeda/components/Button'\nimport { Badge } from '../../../design-systems/andromeda/components/Badge'\n\nfunction Row() { return null }\n\nfunction ButtonDemo() { return <Row><Button icon={Bell} /></Row> }\n\nfunction BadgeDemo() { return <Badge /> }\n\n// ─── Public switcher\nconst DEMOS = {\n  button: ButtonDemo,\n  badge: BadgeDemo,\n}`);
    expect(demos.button).toContain("import { Button } from '../components/Button'");
    expect(demos.button).toContain("function Row");
    expect(demos.button).not.toContain("Badge");
    expect(demos.badge).not.toContain("Row");
  });

  it("ships 39 components and the four free templates, never Pro or exchange-terminal", () => {
    expect(andromeda.items.filter((i) => i.category === "modeles").map((i) => i.slug).sort()).toEqual(["mission-control", "resource-planning", "service-order", "signal-room"]);
    expect(andromeda.count).toBe(43);
    const paths = andromedaRegistry.items.flatMap((i) => i.files.map((f) => f.path));
    expect(paths.some((p) => /andromeda-pro|exchange-terminal|rules\.md/.test(p))).toBe(false);
  });
});
