import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { noGlow, relOf } from "../../../../scripts/import-registry/sources/avara.mjs";
import meta from "./avara/meta.json";
import registry from "../../registry-avara.json";
import curation from "../../../../scripts/import-registry/sources/avara.curation.json";

const BRANDS = /\b(?:Claude|Perplexity|GitHub|Slack|Discord|Google|Stripe|PayPal|LinkedIn|Nike|NIKE|Avara|AVARA|AlgorizeTech|Tailwind|Figma|Webflow|Shopify|Vercel)\b/;

describe("Avara UI import", () => {
  it("places source files in the Dahomey folder: blocks, primitives, helpers and demos", () => {
    expect(relOf("src/components/custom/blocks/AgentGraphBlock.tsx")).toBe("blocks/AgentGraphBlock.tsx");
    expect(relOf("src/components/custom/ui/animated-icons.tsx")).toBe("ui/animated-icons.tsx");
    expect(relOf("src/lib/accent.ts")).toBe("lib/accent.ts");
    expect(relOf("src/preview/demos/agent-graph-demo.tsx")).toBe("demos/agent-graph-demo.tsx");
  });

  it("drops glows and blurred backdrops, keeps hairline rings", () => {
    expect(noGlow('boxShadow: "0 0 24px var(--primary)"')).toBe('boxShadow: "none"');
    expect(noGlow("box-shadow: 0 0 40px rgba(255,0,0,.4);")).toBe("box-shadow: none;");
    expect(noGlow('"rounded-xl shadow-brand-2/20 p-4"')).toBe('"rounded-xl  p-4"');
    expect(noGlow("backdrop-filter: blur(12px); color: red")).toBe(" color: red");
    expect(noGlow('boxShadow: "0 0 0 2px var(--primary)"')).toBe('boxShadow: "0 0 0 2px var(--primary)"');
  });

  it("imports every listed item with a French title and the demo it installs with", () => {
    expect(meta.count).toBe(meta.items.length);
    for (const item of meta.items) {
      const name = item.name.replace(/^avara-/, "");
      const fr = (curation.fr as Record<string, string[]>)[name] ?? (curation.fr as Record<string, string[]>)[`${name}-motion`];
      expect(item.title).toBe(fr?.[0]);
      if (item.demo) expect(item.files.some((f) => f.startsWith("demos/"))).toBe(true);
    }
    expect(meta.categories.find((c) => c.id === "calendriers")?.label).toBe("Calendriers et agenda");
    expect(meta.categories.find((c) => c.id === "agents")?.label).toBe("Agents IA");
    // Only the three GSAP-only components need the gsap package (every other GSAP component comes as its Motion build).
    const gsapItems = registry.items.filter((i) => (i.dependencies ?? []).includes("gsap")).map((i) => i.name).sort();
    expect(gsapItems).toEqual(["avara-ai-chat-workspace", "avara-animated-list", "avara-animated-number"]);
    expect([...curation.gsapOnly].sort()).toEqual(["ai-chat-workspace", "animated-list", "animated-number"]);
    expect(registry.items.every((i) => !i.files.some((f) => f.path.endsWith("/lib/utils.ts")))).toBe(true);
  });
});

describe("Avara UI GSAP-only components", () => {
  const www = join(__dirname, "../..");
  const files = (name: string) =>
    (registry.items.find((i) => i.name === name)?.files ?? []).map((f) => ({ path: f.path, content: readFileSync(join(www, f.path), "utf8") }));

  it("are client components and use GSAP's core only, with no plugin to register", () => {
    for (const name of ["avara-ai-chat-workspace", "avara-animated-list", "avara-animated-number"]) {
      for (const f of files(name).filter((f) => f.path.endsWith(".tsx") && /from "gsap"/.test(f.content))) {
        expect(f.content).toMatch(/^"use client";/);
        expect(f.content).not.toMatch(/from "gsap\/|registerPlugin/);
      }
    }
  });

  it("show no brand logos, glows, gradients or particles in the workspace", () => {
    const code = files("avara-ai-chat-workspace").map((f) => f.content).join("\n");
    expect(code).not.toMatch(/svgl\.app|Google|Slack|Gmail|Notion|Maya Chen|aichat-glow-pulse|aichat-speck|-gradient\(|PARTICLE_COUNT|PRO_SPARKS|RING_MASK/);
  });

  it("show no gradients, glows or particles in the Motion AI chat either", () => {
    const code = files("avara-ai-chat").map((f) => f.content).join("\n");
    expect(code).not.toMatch(/-gradient\(|PARTICLE_COUNT|PRO_SPARKS|RING_MASK|blur-xl|blur-sm/);
  });
});

describe("Avara UI sample content", () => {
  it("shows no brand, product or source name in the titles and descriptions", () => {
    for (const item of meta.items) expect(`${item.title} ${item.description}`).not.toMatch(BRANDS);
  });
});
