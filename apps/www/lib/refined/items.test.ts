import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import registry from "../../registry-refined.json";
import { REFINED_COUNT, REFINED_ITEMS, REFINED_SECTIONS } from "./items";
import taxonomy from "../usage/taxonomy.json";

const HOME = "https://design.dahomey.dev/r/";

describe("Showcase items", () => {
  it("lists exactly the items of registry-refined.json", () => {
    expect(REFINED_ITEMS.map((i) => i.slug).sort()).toEqual(registry.items.map((i) => i.name).sort());
    expect(REFINED_COUNT).toBe(registry.items.length);
  });

  it("ships files that exist, into components/dahomey/refined", () => {
    for (const item of registry.items)
      for (const f of item.files) {
        expect(existsSync(f.path), f.path).toBe(true);
        if (f.type === "registry:ui") expect(f.target).toBe(`@components/dahomey/refined/${f.path.split("/").pop()}`);
      }
  });

  it("ships every refined file its files import, and declares every other Dahomey item they use", () => {
    for (const item of registry.items) {
      const shipped = new Set(item.files.map((f) => f.path.split("/").pop()));
      const deps = new Set((item as { registryDependencies?: string[] }).registryDependencies ?? []);
      const packages = new Set((item as { dependencies?: string[] }).dependencies ?? []);
      for (const f of item.files) {
        if (!f.path.endsWith(".ts") && !f.path.endsWith(".tsx")) continue;
        const source = readFileSync(f.path, "utf8");
        for (const m of source.matchAll(/from "([^"]+)"|import\(?"([^"]+)"/g)) {
          const spec = m[1] ?? m[2];
          if (spec.startsWith("@/components/dahomey/refined/")) expect(shipped, `${item.name}: ${f.path} imports ${spec}`).toContain(`${spec.split("/").pop()}.${existsSync(`registry/dahomey/ui/refined/${spec.split("/").pop()}.tsx`) ? "tsx" : "ts"}`);
          else if (spec.startsWith("@/components/dahomey/motion/")) expect(deps, `${item.name} uses ${spec}`).toContain(`${HOME}${spec.split("/").pop()}.json`);
          else if (spec.startsWith("@/components/dahomey/bot-3d/")) expect(deps, `${item.name} uses ${spec}`).toContain(`${HOME}bot-3d.json`);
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
        expect(sources, `${item.name} declares ${name}`).toContain(`@/components/dahomey/${name}/`);
      }
    }
  });

  it("puts every item in a section, with docs and a usage that imports from components/dahomey/refined", () => {
    for (const item of REFINED_ITEMS) {
      expect(REFINED_SECTIONS.map((s) => s.id)).toContain(item.section);
      expect(item.a11y.length).toBeGreaterThan(2);
      expect(item.api.length).toBeGreaterThan(2);
      expect(item.usage).toContain("@/components/dahomey/refined/");
    }
  });

  it("names no registry item that another registry file already names", async () => {
    const names = registry.items.map((i) => i.name);
    for (const file of readdirSync(".").filter((f) => /^registry(-.+)?\.json$/.test(f) && f !== "registry-refined.json")) {
      const other = JSON.parse(readFileSync(file, "utf8")) as { items: { name: string }[] };
      for (const i of other.items) expect(names).not.toContain(i.name);
    }
  });

  it("files every item under an existing usage sub-section", () => {
    const subs = new Set(taxonomy.sections.flatMap((s: { subs: { id: string }[] }) => s.subs.map((x) => x.id)));
    for (const item of REFINED_ITEMS) expect(subs, item.slug).toContain(item.sub);
  });
});
