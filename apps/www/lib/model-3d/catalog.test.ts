import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import registry3d from "../../registry-3d.json";
import { countByFamily, filterModels, MODEL_FAMILIES, MODELS } from "./catalog";
import { MODEL_3D_COUNT } from "./count";
import { componentName, installCommand, usageSnippet } from "./export";

const www = join(__dirname, "../..");

describe("3D catalogue", () => {
  it("ships a compressed model and its pictures for every entry", () => {
    expect(MODELS.length).toBeGreaterThan(0);
    for (const m of MODELS) {
      const glb = readFileSync(join(www, "public/3d", `${m.slug}.glb`));
      expect(glb.subarray(0, 4).toString(), m.slug).toBe("glTF");
      expect(glb.toString("latin1"), m.slug).toContain("EXT_meshopt_compression");
      expect(glb.length, m.slug).toBe(m.bytes);
      for (const png of [`${m.slug}.png`, `${m.slug}@2x.png`]) expect(existsSync(join(www, "public/3d", png)), png).toBe(true);
      expect(existsSync(join(www, "three/objects", `${m.slug}.py`)), m.slug).toBe(true);
      expect(MODEL_FAMILIES).toContain(m.family);
      expect(m.hover.length).toBeGreaterThan(3);
    }
  });

  it("counts what it lists (the sidebar's number)", () => {
    expect(MODEL_3D_COUNT).toBe(MODELS.length);
    expect(Object.values(countByFamily()).reduce((a, b) => a + b, 0)).toBe(MODELS.length);
    expect(new Set(MODELS.map((m) => m.slug)).size).toBe(MODELS.length);
  });

  it("filters by family and by a search that ignores accents", () => {
    expect(filterModels("afrique", "").every((m) => m.family === "afrique")).toBe(true);
    const djembe = MODELS.find((m) => m.slug === "djembe");
    if (djembe) expect(filterModels(null, "DJEMBE").map((m) => m.slug)).toContain("djembe");
    expect(filterModels(null, "zzzz-nothing")).toEqual([]);
  });
});

describe("3D registry", () => {
  it("has the engine and one item per model, depending on the engine by its absolute URL", () => {
    const names = registry3d.items.map((i) => i.name);
    expect(names[0]).toBe("model-3d");
    expect(names.slice(1).sort()).toEqual(MODELS.map((m) => `3d-${m.slug}`).sort());
    for (const item of registry3d.items.slice(1)) {
      expect(item.registryDependencies).toEqual([`${registry3d.homepage}/r/model-3d.json`]);
      const source = readFileSync(join(www, item.files[0]!.path), "utf8");
      expect(source).toContain(`${registry3d.homepage}/3d/${item.name.slice(3)}.glb`);
      expect(item.files[0]!.target).toMatch(/^@components\/dahomey\/3d\//);
    }
    for (const f of registry3d.items[0]!.files) expect(existsSync(join(www, f.path)), f.path).toBe(true);
  });

  it("names components and writes the install command and the React code", () => {
    expect(componentName("fa-sign")).toBe("FaSign3D");
    expect(componentName("gift")).toBe("Gift3D");
    expect(installCommand("gift")).toBe("pnpm dlx shadcn@latest add @dahomey/3d-gift");
    expect(installCommand("gift", "npm", { url: true })).toBe(`npx shadcn@latest add ${registry3d.homepage}/r/3d-gift.json`);
    expect(usageSnippet("gift", "auto")).toContain("<Gift3D size={320} />");
    expect(usageSnippet("gift", "glass")).toContain('preset="glass"');
  });
});
