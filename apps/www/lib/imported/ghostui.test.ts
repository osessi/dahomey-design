import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/ghostui.curation.json";
import registry from "../../registry-ghostui.json";
import meta from "./ghostui/meta.json";

const read = (rel: string) => readFileSync(join(__dirname, "../../registry/dahomey/ghostui", rel), "utf8");
const demo = (slug: string) => readFileSync(join(__dirname, "../../components/imported/demos/ghostui", `${slug}.tsx`), "utf8");

describe("Ghost UI import", () => {
  it("lists the four pieces Dahomey had no equivalent for, each with a French title and a usage sub-section", () => {
    const listed: Record<string, string> = curation.listed;
    const fr: Record<string, string[]> = curation.fr;
    expect(meta.count).toBe(Object.keys(listed).length);
    for (const item of meta.items) {
      expect(fr[item.slug]?.[0]).toBe(item.title);
      expect(item.usage).toBeTruthy();
    }
    expect(registry.items.every((i) => i.name.startsWith("ghostui-"))).toBe(true);
  });

  it("draws Ghost's tokens from Dahomey's: no role, radius, font or global rule of its own", () => {
    const tokens = read("ui/tokens.css");
    expect(tokens).not.toMatch(/@import|@fontsource|IBM Plex|^\s*--(background|foreground|primary|border|radius|font-sans|font-mono):/m);
    expect(tokens).not.toMatch(/:where\(\*\)|:where\(code\)|data-ui-palette="/);
    expect(tokens).toContain("--palette-500: color-mix(in oklab, var(--foreground) 50%, var(--background))");
    expect(tokens).toContain("Copyright (c) 2026 Ghost UI. MIT licence.");
  });

  it("reads drag and drop from react-aria, adds no package, and shows a neutral postcard", () => {
    for (const item of registry.items) for (const d of item.dependencies ?? []) expect(d).not.toMatch(/^@react-aria\/dnd$|^@fontsource/);
    expect(read("ui/internal/drag-drop.tsx")).toContain('from "react-aria"');
    expect(demo("postcard")).not.toMatch(/Steve|Santa Cruz|Los Altos|Stay hungry/);
  });
});
