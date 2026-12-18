import { describe, expect, it } from "vitest";
import { getItem } from "@/lib/registry";
import { aiPrompt, importLine, INSTALL_ITEMS, snippetText } from "./install-snippets";

const palette = { primary: "#c4521a", brand2: "#6f60e6", brand3: "#3d9a8b" };

describe("install snippets", () => {
  it("offers only registry items", () => {
    for (const { name } of INSTALL_ITEMS) expect(getItem(name), name).toBeDefined();
  });

  it("copies the command for the chosen package manager", () => {
    expect(snippetText("cli", INSTALL_ITEMS[0], "bun", palette)).toBe("bunx --bun shadcn@latest add @dahomey/button");
  });

  it("imports from where shadcn installs the item", () => {
    expect(importLine(INSTALL_ITEMS[0])).toBe('import { Button } from "@/components/dahomey/button"');
    // The orb is a folder: shadcn writes components/dahomey/orb/orb.tsx (checked by scripts/install-smoke.mjs).
    expect(importLine(INSTALL_ITEMS.find((i) => i.name === "orb")!)).toBe('import { Orb } from "@/components/dahomey/orb/orb"');
  });

  it("puts the active palette in the AI prompt", () => {
    const prompt = aiPrompt(INSTALL_ITEMS[1], palette);
    expect(prompt).toContain("@dahomey/fa-loader");
    for (const hex of Object.values(palette)) expect(prompt).toContain(hex);
    expect(prompt).toContain("sans ombre ni dégradé");
  });
});
