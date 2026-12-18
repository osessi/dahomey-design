import { describe, expect, it } from "vitest";
import { flattenGradients, keepNeutrals, mapShapes, mapTokens } from "../../../../scripts/import-registry/sources/beui.mjs";
import meta from "./beui/meta.json";
import registry from "../../registry-beui.json";

describe("beUI import transforms", () => {
  it("maps beUI's theme tokens and utilities onto Dahomey's, leaving the project's stylesheet alone", () => {
    expect(mapTokens("border-border-strong bg-success/10 text-warning")).toBe("border-input bg-brand-3/10 text-primary");
    expect(mapTokens("stroke: var(--border-strong)")).toBe("stroke: var(--input)");
    expect(mapTokens('className="h-64 overflow-y-auto scrollbar-hide"')).toBe('className="h-64 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"');
    // Words in copy and imports are not classes.
    expect(mapTokens('import { pressSound } from "@/lib/sounds/press";')).toBe('import { pressSound } from "@/lib/sounds/press";');
  });

  it("keeps radii to 12, drops shadows, glows and blurred backdrops", () => {
    expect(mapShapes('className="rounded-3xl border bg-card p-4 shadow-lg"')).toBe('className="rounded-xl bg-card p-4"');
    expect(mapShapes('className="fixed inset-0 [backdrop-filter:blur(10px)_saturate(140%)]"')).toBe('className="fixed inset-0 "');
    expect(flattenGradients('className="bg-linear-to-br from-violet-500 to-fuchsia-500 p-4"')).toBe('className="p-4 bg-violet-500"');
  });

  it("keeps fixed neutrals (a white thumb, a black terminal) and maps hues and coloured literals", () => {
    const map = (code: string) => code.replace(/bg-blue-500/g, "bg-primary").replace(/#ff5f57/g, "var(--destructive)");
    expect(keepNeutrals('"bg-neutral-950 text-white/80 bg-blue-500" "#fafaf8" "#ff5f57"', map)).toBe('"bg-neutral-950 text-white/80 bg-primary" "#fafaf8" "var(--destructive)"');
    // White text on a primary fill reads primary-foreground (dark in some themes).
    expect(keepNeutrals('"rounded-full bg-primary text-white"', (c: string) => c)).toBe('"rounded-full bg-primary text-primary-foreground"');
  });

  it("imports every kept item with a French title and the preview scene it installs with", () => {
    expect(meta.count).toBe(meta.items.length);
    for (const item of meta.items) {
      expect(item.demo).toBe(true);
      expect(item.files.some((f) => f.startsWith("previews/"))).toBe(true);
    }
    expect(meta.items.find((i) => i.slug === "bookshelf")?.title).toBe("Étagère de livres");
    // beUI's theme item is not installed, and no item asks for it.
    expect(JSON.stringify(registry)).not.toContain("beui.dev/r/theme.json");
    expect(registry.items.every((i) => !i.files.some((f) => f.path.endsWith("/lib/utils.ts")))).toBe(true);
  });
});
