import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import registry from "../../registry-lumieres-degrades.json";
import taxonomy from "../usage/taxonomy.json";
import { DEGRADE_COUNT, DEGRADE_ITEMS } from "./items-degrades";
import { DEGRADE_SLUGS } from "@/components/lumieres/degrade-demos";

const FILE = "registry-lumieres-degrades.json";

describe("Gradient items (Lumière et dégradés)", () => {
  it("lists exactly the items of the registry file, each with a demo", () => {
    expect(DEGRADE_ITEMS.map((i) => i.slug).sort()).toEqual(registry.items.map((i) => i.name).sort());
    expect(DEGRADE_COUNT).toBe(registry.items.length);
    expect([...DEGRADE_SLUGS].sort()).toEqual(DEGRADE_ITEMS.map((i) => i.slug).sort());
  });

  it("ships files that exist, into components/dahomey/lumieres", () => {
    for (const item of registry.items)
      for (const f of item.files) {
        expect(existsSync(f.path), f.path).toBe(true);
        expect(f.target).toBe(`@components/dahomey/lumieres/${f.path.split("/").pop()}`);
        expect(f.type).toBe(f.path.endsWith(".ts") ? "registry:lib" : "registry:ui");
      }
  });

  it("ships every lumieres file its files import, and needs no package", () => {
    for (const item of registry.items) {
      const shipped = new Set(item.files.map((f) => f.path.split("/").pop()));
      for (const f of item.files) {
        const source = readFileSync(f.path, "utf8");
        for (const m of source.matchAll(/from "([^"]+)"/g)) {
          const spec = m[1];
          if (spec.startsWith("@/components/dahomey/lumieres/")) {
            const base = spec.split("/").pop()!;
            expect([`${base}.ts`, `${base}.tsx`].some((n) => shipped.has(n)), `${item.name}: ${f.path} imports ${spec}`).toBe(true);
          } else expect(["react", "@/lib/utils"], `${item.name}: ${f.path} imports ${spec}`).toContain(spec);
        }
      }
    }
  });

  it("documents every item in French and English, with usage that imports from components/dahomey/lumieres", () => {
    for (const item of DEGRADE_ITEMS) {
      expect(item.section).toBe("degrades");
      expect(item.title.length).toBeGreaterThan(3);
      expect(item.titleEn.length).toBeGreaterThan(3);
      expect(item.lead.length).toBeGreaterThan(40);
      expect(item.leadEn.length).toBeGreaterThan(40);
      expect(item.a11y.length).toBeGreaterThan(2);
      expect(item.api.length).toBeGreaterThan(2);
      expect(item.usage).toContain("@/components/dahomey/lumieres/");
    }
  });

  it("names no registry item that another registry file already names", () => {
    const names = registry.items.map((i) => i.name);
    for (const file of readdirSync(".").filter((f) => /^registry(-.+)?\.json$/.test(f) && f !== FILE)) {
      const other = JSON.parse(readFileSync(file, "utf8")) as { items: { name: string }[] };
      for (const i of other.items) expect(names, `${file}: ${i.name}`).not.toContain(i.name);
    }
  });

  it("files every item under an existing usage sub-section", () => {
    const subs = new Set(taxonomy.sections.flatMap((s: { subs: { id: string }[] }) => s.subs.map((x) => x.id)));
    for (const item of DEGRADE_ITEMS) expect(subs, item.slug).toContain(item.sub);
  });

  it("is built by registry:build", () => {
    const pkg = JSON.parse(readFileSync("package.json", "utf8")) as { scripts: Record<string, string> };
    expect(pkg.scripts["registry:build"]).toContain(`shadcn build ${FILE}`);
  });
});
