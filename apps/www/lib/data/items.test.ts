import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import registry from "../../registry-data.json";
import { DATA_COUNT, DATA_ITEMS, DATA_SECTIONS } from "./items";

describe("data items", () => {
  it("lists exactly the items of registry-data.json", () => {
    expect(DATA_ITEMS.map((i) => i.slug).sort()).toEqual(registry.items.map((i) => i.name).sort());
    expect(DATA_COUNT).toBe(registry.items.length);
  });

  it("ships every file it imports, into components/dahomey/data", () => {
    for (const item of registry.items) {
      const shipped = new Set(item.files.map((f) => f.path.split("/").pop()));
      for (const f of item.files) {
        expect(existsSync(f.path), f.path).toBe(true);
        expect(f.target).toBe(`@components/dahomey/data/${f.path.split("/").pop()}`);
        // Every relative import of a shipped file is shipped too.
        const source = readFileSync(f.path, "utf8");
        for (const [, rel] of source.matchAll(/from "\.\/([\w-]+)"/g)) {
          const found = [...shipped].some((s) => s === `${rel}.ts` || s === `${rel}.tsx`);
          expect(found, `${item.name}: ${f.path} imports ./${rel}`).toBe(true);
        }
        // Other Dahomey items are reached by absolute registry URL.
        for (const [, dep] of source.matchAll(/from "@\/components\/dahomey\/((?!data\/)[\w/-]+)"/g)) {
          const name = dep.split("/").pop();
          expect((item as { registryDependencies?: string[] }).registryDependencies ?? [], `${item.name} uses ${dep}`).toContain(`${registry.homepage}/r/${name}.json`);
        }
        // npm packages imported are declared.
        for (const [, pkg] of source.matchAll(/from "((?:@[\w-]+\/)?[\w-]+)(?:\/[\w/-]+)?"/g)) {
          if (["react", "@/lib"].includes(pkg) || pkg.startsWith("@/")) continue;
          expect((item.dependencies ?? []).map((d) => d.replace(/(.)@.*$/, "$1")), `${item.name}: ${f.path} imports ${pkg}`).toContain(pkg);
        }
      }
    }
  });

  it("puts every item in a section, with docs", () => {
    for (const item of DATA_ITEMS) {
      expect(DATA_SECTIONS.map((s) => s.id)).toContain(item.section);
      expect(item.a11y.length).toBeGreaterThan(1);
      expect(item.api.length).toBeGreaterThan(2);
      expect(item.usage).toContain("@/components/dahomey/data/");
    }
  });

  it("names no registry item twice across registry files", async () => {
    const others = await Promise.all(
      ["registry.json", "registry-calendar.json", "registry-motion.json", "registry-blocks.json", "registry-3d.json", "registry-diagrams.json", "registry-isometric.json", "registry-sign.json", "registry-charts.json", "registry-ai.json"].map(async (f) =>
        JSON.parse(readFileSync(f, "utf8")).items.map((i: { name: string }) => i.name),
      ),
    );
    const names = new Set(others.flat());
    for (const item of registry.items) expect(names.has(item.name), item.name).toBe(false);
  });
});
