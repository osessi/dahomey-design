import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import registry from "../../registry-ai.json";
import { IA_COUNT, IA_ITEMS, IA_SECTIONS } from "./items";

const HOME = "https://design.dahomey.dev/r/";

describe("AI and voice items", () => {
  it("lists exactly the items of registry-ai.json", () => {
    expect(IA_ITEMS.map((i) => i.slug).sort()).toEqual(registry.items.map((i) => i.name).sort());
    expect(IA_COUNT).toBe(registry.items.length);
  });

  it("ships files that exist, into components/dahomey/ai", () => {
    for (const item of registry.items)
      for (const f of item.files) {
        expect(existsSync(f.path), f.path).toBe(true);
        if (f.type === "registry:ui") expect(f.target).toBe(`@components/dahomey/ai/${f.path.split("/").pop()}`);
      }
  });

  it("ships every AI file its files import, and declares every other Dahomey item they use", () => {
    for (const item of registry.items) {
      const shipped = new Set(item.files.map((f) => f.path.split("/").pop()));
      const deps = new Set((item as { registryDependencies?: string[] }).registryDependencies ?? []);
      const packages = new Set((item as { dependencies?: string[] }).dependencies ?? []);
      for (const f of item.files) {
        if (!f.path.endsWith(".ts") && !f.path.endsWith(".tsx")) continue;
        const source = readFileSync(f.path, "utf8");
        for (const m of source.matchAll(/from "([^"]+)"|import "([^"]+)"/g)) {
          const spec = m[1] ?? m[2];
          if (spec.startsWith("@/components/dahomey/ai/")) expect(shipped, `${item.name}: ${f.path} imports ${spec}`).toContain(`${spec.split("/").pop()}.${existsSync(`registry/dahomey/ui/ai/${spec.split("/").pop()}.tsx`) ? "tsx" : "ts"}`);
          else if (spec.startsWith("@/components/dahomey/motion/")) expect(deps, `${item.name} uses ${spec}`).toContain(`${HOME}${spec.split("/").pop()}.json`);
          else if (spec.startsWith("@/components/dahomey/bot-3d/")) expect(deps).toContain(`${HOME}bot-3d.json`);
          else if (spec.startsWith("@/components/dahomey/orb/")) expect(deps).toContain(`${HOME}orb.json`);
          else if (spec === "motion/react") expect(packages, `${item.name} needs motion`).toContain("motion");
          else if (spec.startsWith("@base-ui/react")) expect(packages, `${item.name} needs @base-ui/react`).toContain("@base-ui/react");
        }
      }
    }
  });

  it("puts every item in a section, with docs and a usage that imports from components/dahomey/ai", () => {
    for (const item of IA_ITEMS) {
      expect(IA_SECTIONS.map((s) => s.id)).toContain(item.section);
      expect(item.a11y.length).toBeGreaterThan(2);
      expect(item.api.length).toBeGreaterThan(2);
      expect(item.usage).toContain("@/components/dahomey/ai/");
    }
  });

  it("names no registry item twice across registry files", async () => {
    const names = registry.items.map((i) => i.name);
    for (const file of ["registry.json", "registry-motion.json", "registry-calendar.json", "registry-3d.json", "registry-sign.json", "registry-charts.json", "registry-blocks.json"]) {
      const other = JSON.parse(readFileSync(file, "utf8")) as { items: { name: string }[] };
      for (const i of other.items) expect(names).not.toContain(i.name);
    }
  });
});
