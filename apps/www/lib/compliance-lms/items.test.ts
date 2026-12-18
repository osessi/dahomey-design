import { PRIVATE_NAMES } from "@/lib/test/private-names";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import registry from "../../registry-compliance-lms.json";
import { COMPLIANCE_LMS_COUNT, COMPLIANCE_LMS_ITEMS, COMPLIANCE_LMS_SECTIONS } from "./items";

const HOME = "https://dahomey-design.vercel.app/r/";
const FOLDERS = ["compliance", "lms"];

describe("Compliance and learning items", () => {
  it("lists exactly the items of registry-compliance-lms.json", () => {
    expect(COMPLIANCE_LMS_ITEMS.map((i) => i.slug).sort()).toEqual(registry.items.map((i) => i.name).sort());
    expect(COMPLIANCE_LMS_COUNT).toBe(registry.items.length);
  });

  it("ships files that exist, into their own folder of components/dahomey", () => {
    for (const item of registry.items) {
      const folder = COMPLIANCE_LMS_ITEMS.find((i) => i.slug === item.name)!.folder;
      for (const f of item.files) {
        expect(existsSync(f.path), f.path).toBe(true);
        expect(f.target).toBe(`@components/dahomey/${folder}/${f.path.split("/").pop()}`);
      }
    }
  });

  it("ships every file its files import, and declares every other Dahomey item and package they use", () => {
    for (const item of registry.items) {
      const shipped = new Set(item.files.map((f) => f.path.split("/").pop()));
      const deps = new Set((item as { registryDependencies?: string[] }).registryDependencies ?? []);
      const packages = new Set((item as { dependencies?: string[] }).dependencies ?? []);
      for (const f of item.files) {
        const source = readFileSync(f.path, "utf8");
        for (const m of source.matchAll(/from "([^"]+)"/g)) {
          const spec = m[1];
          const own = FOLDERS.find((d) => spec.startsWith(`@/components/dahomey/${d}/`));
          if (own) {
            const name = spec.split("/").pop()!;
            expect(shipped, `${item.name}: ${f.path} imports ${spec}`).toContain(existsSync(`registry/dahomey/ui/${own}/${name}.tsx`) ? `${name}.tsx` : `${name}.ts`);
          } else if (spec.startsWith("@/components/dahomey/")) expect(deps, `${item.name} uses ${spec}`).toContain(`${HOME}${spec.split("/").pop()}.json`);
          else if (spec.startsWith("@base-ui/react")) expect(packages, `${item.name} needs @base-ui/react`).toContain("@base-ui/react");
          else expect(["react", "@/lib/utils"], `${item.name} imports ${spec}`).toContain(spec);
        }
      }
    }
  });

  it("puts every item in a section, with docs and a usage that imports from its folder", () => {
    for (const item of COMPLIANCE_LMS_ITEMS) {
      expect(COMPLIANCE_LMS_SECTIONS.map((s) => s.id)).toContain(item.section);
      expect(item.a11y.length).toBeGreaterThan(2);
      expect(item.api.length).toBeGreaterThan(2);
      expect(item.usage).toContain(`@/components/dahomey/${item.folder}/`);
    }
  });

  it("names no registry item that another registry file already names", () => {
    const names = registry.items.map((i) => i.name);
    for (const file of readdirSync(".").filter((f) => /^registry(-.+)?\.json$/.test(f) && f !== "registry-compliance-lms.json")) {
      const other = JSON.parse(readFileSync(file, "utf8")) as { items: { name: string }[] };
      for (const i of other.items) expect(names).not.toContain(i.name);
    }
  });

  it("names no private project in what it ships or shows", () => {
    const shipped = registry.items.flatMap((i) => i.files.map((f) => readFileSync(f.path, "utf8")));
    const site = ["lib/compliance-lms/items.ts", "components/compliance-lms/sample.ts", "components/compliance-lms/demos.tsx", "public/demo-scorm/hameconnage/sco-1.html"].map((p) => readFileSync(p, "utf8"));
    for (const text of [...shipped, ...site]) expect(text).not.toMatch(PRIVATE_NAMES);
  });
});
