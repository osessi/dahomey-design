import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Cojeev and 0nlyType style every component through their own CSS variables. The importer
// rewrites their tokens.css as a bridge onto Dahomey's tokens: these guard what it wrote.
const dir = join(__dirname, "../../registry/dahomey");
const read = (path: string) => readFileSync(join(dir, path), "utf8");
const live = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "");
const ROLES = /^\s*--(background|foreground|primary|primary-foreground|secondary|muted|muted-foreground|accent|border|input|ring|destructive|card|popover)\s*:/m;

describe.each([
  ["cojeev", "cojeev/styles/tokens.css"],
  ["0nlyType", "onlytype/styles/tokens.css"],
])("%s token bridge", (_, path) => {
  const css = live(read(path));

  it("defines no colour of its own: every colour is a Dahomey token", () => {
    expect(css).not.toMatch(/#[\da-f]{3,8}\b/i);
    expect(css.replace(/rgb\(0 0 0 \/ [\d.]+\)/g, "")).not.toMatch(/\brgba?\(|\bhsla?\(|\boklch\(/i);
  });

  it("leaves the shadcn role names to the host project", () => {
    expect(css).not.toMatch(ROLES);
  });

  it("drops the source's own dark mode and schemes (Dahomey's tokens flip)", () => {
    expect(css).not.toMatch(/data-mode|nocturne|data-scheme/);
  });
});

describe("imported design systems", () => {
  it("never ship design handoff files, instruction files or the unused font pairs", () => {
    const all = (sub: string): string[] => readdirSync(join(dir, sub), { recursive: true }).map(String);
    const files = [...all("cojeev"), ...all("onlytype")];
    expect(files.filter((f) => /reference\/|CLAUDE\.md|AGENTS\.md|fonts-(press|paris|salon)\.css/.test(f))).toEqual([]);
    expect(all("cojeev")).not.toContain("styles/fonts.css");
  });

  it("keep the licence and font notices with the core items", () => {
    expect(read("cojeev/NOTICES.txt")).toMatch(/Sanjay Kumar/);
    expect(read("onlytype/styles/FONT-NOTICES.md")).toMatch(/SIL Open Font License/);
    expect(read("onlytype/styles/LICENCE-0nlytype.md")).toMatch(/MIT License/);
  });
});
