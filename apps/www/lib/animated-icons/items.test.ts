import { PRIVATE_NAMES } from "@/lib/test/private-names";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import registry from "../../registry-animated-icons.json";
import { ANIMATED_ICON_COUNT, ANIMATED_ICON_ITEMS, ANIMATED_ICON_SECTIONS, ICON_ENTRIES, iconSlug } from "./items";

const HOME = "https://dahomey-design.vercel.app/r/";
type Item = (typeof registry.items)[number] & { registryDependencies?: string[]; dependencies?: string[] };
const items = registry.items as Item[];

describe("Animated icon items", () => {
  it("lists exactly the items of registry-animated-icons.json", () => {
    expect(ANIMATED_ICON_ITEMS.map((i) => i.slug).sort()).toEqual(items.map((i) => i.name).sort());
    expect(ANIMATED_ICON_COUNT).toBe(items.length);
  });

  it("ships files that exist, into components/dahomey/animated-icon", () => {
    for (const item of items)
      for (const f of item.files) {
        expect(existsSync(f.path), f.path).toBe(true);
        expect(f.target).toBe(`@components/dahomey/animated-icon/${f.path.split("/").pop()}`);
      }
  });

  it("gives every icon its own file, exporting the component the docs name", () => {
    for (const e of ICON_ENTRIES) {
      const item = items.find((i) => i.name === iconSlug(e.name))!;
      expect(item, e.name).toBeDefined();
      expect(item.files.map((f) => f.path)).toEqual([`registry/dahomey/ui/animated-icon/${e.name}.tsx`]);
      expect(readFileSync(item.files[0].path, "utf8")).toContain(`export const ${e.component} =`);
      expect(item.registryDependencies).toContain(`${HOME}animated-icon.json`);
    }
  });

  it("declares every package and Dahomey item its files import, and nothing else", () => {
    for (const item of items) {
      const shipped = new Set(item.files.map((f) => f.path.split("/").pop()!.replace(/\.tsx?$/, "")));
      const deps = new Set(item.registryDependencies ?? []);
      const packages = new Set(item.dependencies ?? []);
      const used = new Set<string>();
      for (const f of item.files) {
        const source = readFileSync(f.path, "utf8");
        for (const m of source.matchAll(/from "([^"]+)"/g)) {
          const spec = m[1];
          if (spec.startsWith("@/components/dahomey/animated-icon/")) {
            const name = spec.split("/").pop()!;
            if (!shipped.has(name)) {
              expect(name, `${item.name} imports ${spec}`).toMatch(/^(animated-icon|use-icon-motion)$/);
              used.add(`${HOME}animated-icon.json`);
            }
          } else if (spec.startsWith("@/components/dahomey/")) used.add(`${HOME}${spec.split("/").pop()}.json`);
          else if (spec === "motion/react") expect(packages, `${item.name} needs motion`).toContain("motion");
          else if (spec.startsWith("@phosphor-icons/react")) expect(packages, `${item.name} needs phosphor`).toContain("@phosphor-icons/react");
          else expect(spec, `${item.name}: unexpected import`).toBe("react");
        }
      }
      expect([...deps].sort(), item.name).toEqual([...used].sort());
    }
  });

  it("puts every item in a section, with docs and a usage that imports from components/dahomey/animated-icon", () => {
    for (const item of ANIMATED_ICON_ITEMS) {
      expect(ANIMATED_ICON_SECTIONS.map((s) => s.id)).toContain(item.section);
      expect(item.a11y.length).toBeGreaterThan(2);
      expect(item.api.length).toBeGreaterThan(2);
      expect(item.usage).toContain("@/components/dahomey/animated-icon/");
    }
  });

  it("names no registry item twice across registry files", async () => {
    const { readdirSync } = await import("node:fs");
    const names = items.map((i) => i.name);
    for (const file of readdirSync(".").filter((f) => /^registry(-.+)?\.json$/.test(f) && f !== "registry-animated-icons.json")) {
      const other = JSON.parse(readFileSync(file, "utf8")) as { items: { name: string }[] };
      for (const i of other.items) expect(names, file).not.toContain(i.name);
    }
  });

  it("names no private project in the files it ships", () => {
    for (const item of items)
      for (const f of item.files) expect(readFileSync(f.path, "utf8")).not.toMatch(PRIVATE_NAMES);
  });
});
