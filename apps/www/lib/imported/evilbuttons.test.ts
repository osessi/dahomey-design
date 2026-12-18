import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/evilbuttons.curation.json";
import registry from "../../registry-evilbuttons.json";
import meta from "./evilbuttons/meta.json";

const read = (rel: string) => readFileSync(join(__dirname, "../../registry/dahomey/evilbuttons", rel), "utf8");

describe("evilbuttons import", () => {
  it("lists the kept buttons, each with a French title, filed by usage", () => {
    const listed: Record<string, string> = curation.listed;
    const fr: Record<string, string[]> = curation.fr;
    expect(meta.count).toBe(Object.keys(listed).length);
    for (const item of meta.items) {
      expect(fr[item.slug]?.[0]).toBe(item.title);
      expect(["blocs-boutons", "f-confirmation", "f-code"]).toContain(item.usage);
    }
    expect(registry.items.every((i) => i.name.startsWith("evil-"))).toBe(true);
  });

  it("leaves out duplicates, glows and brand look-alikes", () => {
    const slugs = meta.items.map((i) => i.slug);
    for (const n of ["sticky", "hold-button", "copy-button", "brutal-button", "evil-eye-button", "demonic-button", "aqua-button", "minecraft-button", "shiny-button", "glitch-button"]) expect(slugs).not.toContain(n);
  });

  it("draws no coloured glow, keeps the Apache-2.0 notice and speaks French", () => {
    const ash = read("ash-burst-button.tsx");
    expect(ash).not.toMatch(/rgb\(239_68_68|from-\[#353535\]|info\.glow\) \{/);
    expect(read("reveal-button.tsx")).not.toMatch(/rgb\(16_185_129/);
    expect(read("slide-to-detonate.tsx")).not.toContain("0_0_16px_-2px_rgb(255_255_255");
    expect(read("doubt-button.tsx")).toContain('"Vous êtes sûr ?"');
    expect(read("click-powerup.tsx")).toContain("Apache-2.0 licence");
  });
});
