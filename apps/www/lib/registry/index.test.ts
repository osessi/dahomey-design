import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import registry from "../../registry.json";
import { CATEGORIES, countByCategory, getItem, getItems, isRecent, NEW_FOR_DAYS } from "./index";

describe("registry index", () => {
  it("lists every item declared in registry.json", () => {
    expect(getItems().length).toBe(registry.items.length);
    expect(getItems().length).toBeGreaterThan(0);
  });

  it("countByCategory matches the declared items", () => {
    const counts = countByCategory();
    expect(Object.keys(counts).sort()).toEqual([...CATEGORIES].sort());
    for (const category of CATEGORIES) {
      expect(counts[category]).toBe(registry.items.filter((i) => i.meta.category === category).length);
    }
    expect(Object.values(counts).reduce((a, b) => a + b, 0)).toBe(registry.items.length);
  });

  it("getItem finds items by name", () => {
    const item = getItem("fa-loader");
    expect(item?.title).toBe("Fa loader");
    expect(item?.pro).toBe(false);
    expect(Array.isArray(item?.tags)).toBe(true);
    expect(getItem("nope")).toBeUndefined();
  });

  it("every item has complete metadata and no pro item in v1", () => {
    for (const item of getItems()) {
      expect(item.title).toBeTruthy();
      expect(item.description).toBeTruthy();
      expect(CATEGORIES).toContain(item.category);
      expect(item.pro).toBe(false);
      expect(item.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("registers the 8 orb items", () => {
    const names = ["orb", ...["sleeping", "listening", "thinking", "consulting", "acting", "confirming", "speaking"].map((s) => `orb-${s}`)];
    for (const name of names) {
      expect(registry.items.some((i) => i.name === name), name).toBe(true);
      expect(getItem(name)?.category).toBe("effets");
    }
    expect(registry.items.filter((i) => i.name.startsWith("orb"))).toHaveLength(8);
  });

  it("ships the Dahomey extra tokens with every item that reads them", () => {
    const extra = ["surface-1", "surface-2", "surface-3", "brand-2", "brand-3"];
    for (const item of registry.items) {
      const source = item.files.map((f) => readFileSync(join(__dirname, "../..", f.path), "utf8")).join("\n");
      const used = extra.filter((name) => source.includes(`--${name}`));
      if (!used.length) continue;
      const vars = (item as { cssVars?: Record<string, Record<string, string>> }).cssVars;
      for (const name of used) {
        expect(vars?.light?.[name], `${item.name} light --${name}`).toMatch(/^#[0-9a-f]{6}$/);
        expect(vars?.dark?.[name], `${item.name} dark --${name}`).toMatch(/^#[0-9a-f]{6}$/);
        expect(vars?.theme?.[`color-${name}`], `${item.name} @theme --color-${name}`).toBe(`var(--${name})`);
      }
      // Without the variables (a project that skipped them), the classes still fall back to shadcn tokens.
      expect(source, `${item.name} uses a bare surface utility`).not.toMatch(/\b(bg|text|ring|border)-surface-[123]\b/);
      expect(source, `${item.name} reads a surface without fallback`).not.toMatch(/var\(--surface-[123]\)/);
    }
  });

  it("« Nouveau » lasts NEW_FOR_DAYS days after the last update", () => {
    const now = Date.parse("2026-12-31T00:00:00Z");
    expect(NEW_FOR_DAYS).toBe(30);
    expect(isRecent("2026-12-02", now)).toBe(true);
    expect(isRecent("2026-12-01", now)).toBe(true);
    expect(isRecent("2026-11-30", now)).toBe(false);
    expect(isRecent("2027-01-05", now)).toBe(false);
    for (const item of getItems()) expect(item.isNew).toBe(isRecent(item.updatedAt));
  });

  it("the README lists every item and the registry's homepage", () => {
    const readme = readFileSync(join(__dirname, "../../../../README.md"), "utf8");
    for (const item of registry.items) expect(readme, item.name).toContain(`\`@dahomey/${item.name}\``);
    expect(readme).toContain(`${registry.homepage}/r/{name}.json`);
  });

  it("installs every component into components/dahomey, never components/ui", () => {
    for (const item of registry.items) {
      for (const file of item.files as { path: string; type: string; target?: string }[]) {
        if (file.path.startsWith("registry/dahomey/ui/")) {
          expect(file.target, file.path).toBe(`@components/dahomey/${file.path.slice("registry/dahomey/ui/".length)}`);
        } else {
          expect(file.path, file.path).toMatch(/^registry\/dahomey\/lib\//);
        }
      }
    }
  });
});
