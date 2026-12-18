import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import registry from "../../registry-app.json";
import { APP_COUNT, APP_ITEMS, APP_SECTIONS } from "./items";

const HOME = "https://design.dahomey.dev/r/";

describe("Application items", () => {
  it("lists exactly the items of registry-app.json", () => {
    expect(APP_ITEMS.map((i) => i.slug).sort()).toEqual(registry.items.map((i) => i.name).sort());
    expect(APP_COUNT).toBe(registry.items.length);
  });

  it("ships files that exist, into components/dahomey/app", () => {
    for (const item of registry.items)
      for (const f of item.files) {
        expect(existsSync(f.path), f.path).toBe(true);
        if (f.type === "registry:ui") expect(f.target).toBe(`@components/dahomey/app/${f.path.split("/").pop()}`);
      }
  });

  it("ships every application file its files import, and declares every other Dahomey item they use", () => {
    for (const item of registry.items) {
      const shipped = new Set(item.files.map((f) => f.path.split("/").pop()));
      const deps = new Set((item as { registryDependencies?: string[] }).registryDependencies ?? []);
      const packages = new Set((item as { dependencies?: string[] }).dependencies ?? []);
      for (const f of item.files) {
        if (!f.path.endsWith(".ts") && !f.path.endsWith(".tsx")) continue;
        const source = readFileSync(f.path, "utf8");
        for (const m of source.matchAll(/from "([^"]+)"|import "([^"]+)"/g)) {
          const spec = m[1] ?? m[2];
          if (spec.startsWith("@/components/dahomey/app/")) expect(shipped, `${item.name}: ${f.path} imports ${spec}`).toContain(`${spec.split("/").pop()}.${existsSync(`registry/dahomey/ui/app/${spec.split("/").pop()}.tsx`) ? "tsx" : "ts"}`);
          else if (spec.startsWith("@/components/dahomey/motion/")) expect(deps, `${item.name} uses ${spec}`).toContain(`${HOME}${spec.split("/").pop()}.json`);
          else if (/^@\/components\/dahomey\/(checkbox|switch)$/.test(spec)) expect(deps, `${item.name} uses ${spec}`).toContain(`${HOME}${spec.split("/").pop()}.json`);
          else if (spec === "motion/react") expect(packages, `${item.name} needs motion`).toContain("motion");
          else if (spec.startsWith("@base-ui/react")) expect(packages, `${item.name} needs @base-ui/react`).toContain("@base-ui/react");
        }
      }
    }
  });

  it("declares no Dahomey item it does not use", () => {
    for (const item of registry.items) {
      const sources = item.files.map((f) => readFileSync(f.path, "utf8")).join("\n");
      for (const dep of (item as { registryDependencies?: string[] }).registryDependencies ?? []) {
        const name = dep.replace(HOME, "").replace(/\.json$/, "");
        expect(sources, `${item.name} declares ${name}`).toContain(`@/components/dahomey/${name}"`);
      }
    }
  });

  it("puts every item in a section, with docs and a usage that imports from components/dahomey/app", () => {
    for (const item of APP_ITEMS) {
      expect(APP_SECTIONS.map((s) => s.id)).toContain(item.section);
      expect(item.a11y.length).toBeGreaterThan(2);
      expect(item.api.length).toBeGreaterThan(2);
      expect(item.usage).toContain("@/components/dahomey/app/");
    }
  });

  it("names no registry item twice across registry files", async () => {
    const names = registry.items.map((i) => i.name);
    for (const file of ["registry.json", "registry-motion.json", "registry-calendar.json", "registry-3d.json", "registry-sign.json", "registry-charts.json", "registry-blocks.json", "registry-ai.json", "registry-data.json"]) {
      const other = JSON.parse(readFileSync(file, "utf8")) as { items: { name: string }[] };
      for (const i of other.items) expect(names).not.toContain(i.name);
    }
  });
});
