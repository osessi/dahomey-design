import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import registry from "../../registry-lumieres.json";
import degrades from "../../registry-lumieres-degrades.json";
import { LUMIERE_COUNT, LUMIERE_ITEMS, LUMIERE_SECTIONS, lumiereCopy } from "./items";
import taxonomy from "../usage/taxonomy.json";

const HOME = "https://design.dahomey.dev/r/";

describe("Light items", () => {
  it("lists exactly the items of registry-lumieres.json", () => {
    expect(LUMIERE_ITEMS.map((i) => i.slug).sort()).toEqual([...registry.items, ...degrades.items].map((i) => i.name).sort());
    expect(LUMIERE_COUNT).toBe(registry.items.length + degrades.items.length);
  });

  it("ships files that exist, into components/dahomey/lumieres", () => {
    for (const item of registry.items)
      for (const f of item.files) {
        expect(existsSync(f.path), f.path).toBe(true);
        expect(f.target).toBe(`@components/dahomey/lumieres/${f.path.split("/").pop()}`);
      }
  });

  it("ships or declares every local file its files import", () => {
    const owner = new Map<string, string>();
    for (const item of registry.items) for (const f of item.files) owner.set(f.path.split("/").pop()!.replace(/\.tsx?$/, ""), item.name);
    for (const item of registry.items) {
      const shipped = new Set(item.files.map((f) => f.path.split("/").pop()!.replace(/\.tsx?$/, "")));
      const deps = new Set((item as { registryDependencies?: string[] }).registryDependencies ?? []);
      for (const f of item.files) {
        const source = readFileSync(f.path, "utf8");
        for (const m of source.matchAll(/from "\.\/([^"]+)"/g)) {
          if (shipped.has(m[1])) continue;
          expect(deps, `${item.name}: ${f.path} imports ./${m[1]}`).toContain(`${HOME}${owner.get(m[1])}.json`);
        }
        expect(source, `${f.path} must not reach into the site`).not.toMatch(/from "@\/(components|lib)\/(?!utils")/);
      }
    }
  });

  it("puts every item in a section, with docs in both languages and a usage from components/dahomey/lumieres", () => {
    for (const item of LUMIERE_ITEMS) {
      expect(LUMIERE_SECTIONS.map((s) => s.id)).toContain(item.section);
      expect(item.a11y.length).toBeGreaterThan(2);
      expect(item.en.a11y).toHaveLength(item.a11y.length);
      expect(item.api.length).toBeGreaterThan(2);
      expect(item.en.api).toHaveLength(item.api.length);
      expect(item.usage).toContain("@/components/dahomey/lumieres/");
      expect(lumiereCopy(item, "en").title).toBe(item.en.title);
      expect(lumiereCopy(item, "fr").api[0].text).toBe(item.api[0].text);
    }
  });

  it("names no registry item that another registry file already names", () => {
    const names = registry.items.map((i) => i.name);
    for (const file of readdirSync(".").filter((f) => /^registry(-.+)?\.json$/.test(f) && f !== "registry-lumieres.json" && f !== "registry-lumieres-degrades.json")) {
      const other = JSON.parse(readFileSync(file, "utf8")) as { items: { name: string }[] };
      for (const i of other.items) expect(names).not.toContain(i.name);
    }
  });

  it("files every item under an existing usage sub-section", () => {
    const subs = new Set(taxonomy.sections.flatMap((s: { subs: { id: string }[] }) => s.subs.map((x) => x.id)));
    for (const item of LUMIERE_ITEMS) expect(subs, item.slug).toContain(item.sub);
  });

  it("is built by registry:build before the final shadcn build", () => {
    const script = JSON.parse(readFileSync("package.json", "utf8")).scripts["registry:build"] as string;
    expect(script).toMatch(/shadcn build registry-lumieres\.json && .*shadcn build$/);
  });
});
