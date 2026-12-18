import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { registrySchema } from "shadcn/schema";
import { describe, expect, it } from "vitest";
import { build } from "./llms-build.mjs";

/** A miniature apps/www: two registry files, one imported collection, a two-section taxonomy. */
function fixture() {
  const root = mkdtempSync(path.join(tmpdir(), "dahomey-llms-"));
  const write = (rel: string, data: unknown) => {
    mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    writeFileSync(path.join(root, rel), JSON.stringify(data));
  };
  const homepage = "https://example.test";
  write("registry.json", {
    name: "dahomey",
    homepage,
    items: [{ name: "button", type: "registry:ui", title: "Button", description: "A button with   five variants.", meta: { category: "formulaires" } }],
  });
  write("registry-sections.json", {
    name: "dahomey",
    homepage,
    items: [
      { name: "pricing-cards", type: "registry:block", title: "Pricing cards", description: "Three plans side by side, the middle one highlighted.", meta: { category: "sections" } },
      { name: "button", type: "registry:ui", title: "Duplicate", description: "Ignored: the first file wins." },
      { name: "kit-hero", type: "registry:block", title: "Hero", description: "", meta: { description: "", source: "kit" } },
      { name: "font-geist", type: "registry:font", title: "Geist", description: "The Dahomey sans-serif." },
    ],
  });
  write("lib/imported/catalog.json", [{ id: "kit", name: "Kit UI", route: "kit" }]);
  write("lib/imported/kit/meta.json", { items: [{ name: "kit-hero", usage: "blocs-heros" }] });
  write("lib/usage/taxonomy.json", {
    universes: [],
    sections: [
      { id: "blocs", label: "Blocs", slug: "blocs", subs: [{ id: "blocs-heros", label: "Héros", slug: "heros" }] },
      { id: "formulaires", label: "Formulaires", slug: "formulaires", subs: [{ id: "f-boutons", label: "Boutons", slug: "boutons" }] },
    ],
  });
  write("messages/en.json", { navIds: { blocs: "Blocks", "blocs-heros": "Heroes", formulaires: "Forms", "f-boutons": "Buttons" } });
  mkdirSync(path.join(root, "public/r"), { recursive: true });
  return root;
}

describe("llms build", () => {
  it("indexes every item once, with categories, the first registry file winning", () => {
    const root = fixture();
    build(root);
    const index = JSON.parse(readFileSync(path.join(root, "public/r/registry.json"), "utf8"));
    expect(index.items.map((i: { name: string }) => i.name)).toEqual(["button", "pricing-cards", "kit-hero", "font-geist"]);
    for (const item of index.items) {
      expect(item.title).toBeTruthy();
      expect(item.description).toBeTruthy();
      expect(item.categories.length).toBeGreaterThan(0);
      expect(item).not.toHaveProperty("files");
    }
    expect(index.items[0]).toMatchObject({ title: "Button", description: "A button with five variants.", categories: ["forms"] });
    expect(index.items[1].categories).toEqual(["blocks", "marketing-sections"]);
    expect(index.items[2].categories).toEqual(["blocks", "heroes"]);
  });

  it("writes llms-full.txt grouped by section, one line per item", () => {
    const root = fixture();
    build(root);
    const full = readFileSync(path.join(root, "public/llms-full.txt"), "utf8");
    expect(full).toMatch(/^# Dahomey Design/);
    expect(full).toContain("## Blocks (2)");
    expect(full).toContain("## Forms (1)");
    expect(full).toContain("## Typography and fonts (1)");
    expect(full.indexOf("## Blocks")).toBeLessThan(full.indexOf("## Forms"));
    expect(full).toContain("- `@dahomey/button` — Button — A button with five variants. — ui — Forms");
    expect(full).toContain("- `@dahomey/pricing-cards` — Pricing cards — Three plans side by side, the middle one highlighted. — block — Marketing sections");
    // No description of its own: a fallback line, never an empty field.
    expect(full).toContain("- `@dahomey/kit-hero` — Hero — Hero: heroes item from Kit UI. — block — Heroes");
  });

  it("writes llms.txt in the llmstxt.org shape, linking the index, the full list and each section", () => {
    const root = fixture();
    build(root);
    const llms = readFileSync(path.join(root, "public/llms.txt"), "utf8");
    const lines = llms.split("\n");
    expect(lines[0]).toBe("# Dahomey Design");
    expect(lines[2]).toMatch(/^> A shadcn registry \(`@dahomey`\) of 4 installable/);
    expect(llms).toContain('"@dahomey": "https://example.test/r/{name}.json"');
    expect(llms).toContain("npx shadcn@latest mcp init");
    expect(llms).toContain("(https://example.test/r/registry.json)");
    expect(llms).toContain("(https://example.test/llms-full.txt)");
    expect(llms).toContain("- [Blocks](https://example.test/en/catalogue/blocs/heros): 2 items");
    expect(llms).toContain("- Typography and fonts: 1 item: Typography and fonts.");
    expect(llms).toContain("`@dahomey/icon-<set>-<name>`");
  });

  it("flags items an agent would struggle with", () => {
    const { audit } = build(fixture(), { write: false });
    expect(audit.noDescription).toEqual(["kit-hero"]);
    expect(audit.short).toEqual(["button", "font-geist"]);
  });

  it("covers the real registry: every item titled, described and categorised", () => {
    const { index, items } = build(process.cwd(), { write: false });
    // The CLI rejects the whole index when one entry breaks its schema (a font without `font`…).
    expect(registrySchema.safeParse(index).success).toBe(true);
    const names = new Set(items.map((i) => i.name));
    expect(names.size).toBe(items.length);
    expect(items.length).toBeGreaterThan(1000);
    for (const item of index.items) {
      expect(item.title, item.name).toBeTruthy();
      expect(item.description, item.name).toBeTruthy();
      expect(item.categories.length, item.name).toBeGreaterThan(0);
    }
  });
});
