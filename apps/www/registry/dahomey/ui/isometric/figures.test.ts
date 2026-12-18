import { readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FIGURES } from "@/lib/isometric/catalogue";
import { ISO_FIGURE_COUNT } from "@/lib/isometric/count";
import registry from "@/registry-isometric.json";
import { layout, VIEW_H, VIEW_W } from "./engine";
import { ISO_CATEGORIES, type Part } from "./types";

const www = join(__dirname, "../../../..");
const files = readdirSync(join(__dirname, "figures"))
  .filter((f) => f.endsWith(".ts"))
  .map((f) => f.replace(/\.ts$/, ""));

describe("figure catalogue", () => {
  it("lists every figure file once, and the sidebar count is the real count", () => {
    expect(FIGURES.map((f) => f.slug).sort()).toEqual(files.sort());
    expect(new Set(FIGURES.map((f) => f.slug)).size).toBe(FIGURES.length);
    expect(ISO_FIGURE_COUNT).toBe(FIGURES.length);
    expect(FIGURES.length).toBeGreaterThanOrEqual(40);
  });

  it("registry-isometric.json has the engine and one item per figure, installed into components/dahomey/isometric", () => {
    expect(registry.items.map((i) => i.name)).toEqual(["isometric", ...FIGURES.map((f) => `iso-${f.slug}`)]);
    for (const item of registry.items) {
      expect(item.meta.pro).toBe(false);
      for (const file of item.files) {
        expect(existsSync(join(www, file.path)), file.path).toBe(true);
        expect(file.target).toBe(`@components/dahomey/${file.path.slice("registry/dahomey/ui/".length)}`);
      }
      if (item.name !== "isometric") expect((item as { registryDependencies?: string[] }).registryDependencies).toEqual([`${registry.homepage}/r/isometric.json`]);
    }
  });
});

describe.each(FIGURES.map((f) => [f.slug, f] as const))("%s", (_slug, figure) => {
  it("has a French title, a description, a category and tags", () => {
    expect(figure.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    expect(figure.title.trim().length).toBeGreaterThan(2);
    expect(figure.title[0]).toBe(figure.title[0].toUpperCase());
    expect(figure.description.length).toBeGreaterThan(20);
    expect(figure.description.length).toBeLessThanOrEqual(140);
    expect(figure.description).toMatch(/[.]$/);
    expect(ISO_CATEGORIES).toContain(figure.category);
    expect(figure.tags.length).toBeGreaterThanOrEqual(3);
    for (const tag of figure.tags) expect(tag).toBe(tag.toLowerCase().trim());
    expect(new Set(figure.tags).size).toBe(figure.tags.length);
    expect(typeof figure.pro).toBe("boolean");
  });

  it("has groups that answer the pointer, each with parts, and a valid mark", () => {
    const ids = Object.keys(figure.groups);
    expect(ids.length).toBeGreaterThan(0);
    const used = new Set(figure.parts.map((p: Part) => p.group).filter(Boolean));
    for (const p of figure.parts) if (p.group) expect(ids, `part group ${p.group}`).toContain(p.group);
    for (const id of ids) expect(used.has(id), `group ${id} has no part`).toBe(true);
    if (figure.mark) expect(ids).toContain(figure.mark);
    if (figure.spread !== undefined) expect(figure.spread).toBeGreaterThanOrEqual(0);
    if (figure.spread !== undefined) expect(figure.spread).toBeLessThanOrEqual(1);
  });

  it("fits the 0 0 400 320 viewBox in every pose, at a readable scale", () => {
    const lay = layout(figure);
    const [x0, y0, x1, y1] = lay.bounds;
    expect(x0).toBeGreaterThanOrEqual(0);
    expect(y0).toBeGreaterThanOrEqual(0);
    expect(x1).toBeLessThanOrEqual(VIEW_W);
    expect(y1).toBeLessThanOrEqual(VIEW_H);
    expect(lay.scale).toBeGreaterThan(1.5);
    for (const el of lay.elements) if (el.role !== "dot") expect(el.d, el.role).not.toMatch(/NaN|Infinity/);
  });
});
