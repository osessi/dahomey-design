import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import registry from "../../registry-editor.json";
import { EDITOR_COUNT, EDITOR_ITEMS, EDITOR_SECTIONS } from "./items";

/** Packages each npm import needs declared (subpaths fold into their package). */
const pkg = (spec: string) => (spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]);

describe("Editor items", () => {
  it("lists exactly the items of registry-editor.json", () => {
    expect(EDITOR_ITEMS.map((i) => i.slug).sort()).toEqual(registry.items.map((i) => i.name).sort());
    expect(EDITOR_COUNT).toBe(registry.items.length);
  });

  it("ships files that exist, into components/dahomey/editor", () => {
    for (const item of registry.items)
      for (const f of item.files) {
        expect(existsSync(f.path), f.path).toBe(true);
        expect(f.target).toBe(`@components/dahomey/editor/${f.path.split("/").pop()}`);
      }
  });

  it("ships every editor file its files import, and declares every package", () => {
    for (const item of registry.items) {
      const shipped = new Set(item.files.map((f) => f.path.split("/").pop()));
      const packages = new Set(item.dependencies ?? []);
      for (const f of item.files) {
        const source = readFileSync(f.path, "utf8");
        for (const m of source.matchAll(/from "([^"]+)"/g)) {
          const spec = m[1];
          if (spec.startsWith("@/components/dahomey/editor/")) {
            const base = spec.split("/").pop()!;
            expect(shipped, `${item.name}: ${f.path} imports ${spec}`).toContain(existsSync(`registry/dahomey/ui/editor/${base}.tsx`) ? `${base}.tsx` : `${base}.ts`);
          } else if (spec.startsWith("@/")) expect(spec, `${item.name}: ${f.path}`).toBe("@/lib/utils");
          else if (!["react", "react-dom"].includes(spec)) expect(packages, `${item.name} needs ${pkg(spec)} (${f.path})`).toContain(pkg(spec));
        }
      }
    }
  });

  it("uses only free, MIT-licensed Tiptap packages", () => {
    const pro = /@tiptap-pro|@tiptap-cloud|extension-(collaboration|ai|comments|mathematics|emoji|file-handler|unique-id|table-of-contents|drag-handle|invisible-characters|pages|export|import)/;
    for (const item of registry.items) for (const dep of item.dependencies ?? []) expect(dep, item.name).not.toMatch(pro);
    for (const dep of new Set(registry.items.flatMap((i) => i.dependencies ?? []).filter((d) => d.startsWith("@tiptap/")))) {
      const json = JSON.parse(readFileSync(`node_modules/${dep}/package.json`, "utf8")) as { license: string };
      expect(json.license, dep).toBe("MIT");
    }
  });

  it("never injects HTML or runs code", () => {
    for (const item of registry.items)
      for (const f of item.files) {
        const source = readFileSync(f.path, "utf8");
        expect(source, f.path).not.toMatch(/dangerouslySetInnerHTML|\beval\(|new Function\(|innerHTML\s*=/);
      }
  });

  it("puts every item in a section, with docs and a usage that imports from components/dahomey/editor", () => {
    for (const item of EDITOR_ITEMS) {
      expect(EDITOR_SECTIONS.map((s) => s.id)).toContain(item.section);
      expect(item.a11y.length).toBeGreaterThan(2);
      expect(item.api.length).toBeGreaterThan(2);
      expect(item.usage).toContain("@/components/dahomey/editor/");
    }
  });

  it("names no registry item that another registry file already names", () => {
    const names = registry.items.map((i) => i.name);
    for (const file of readdirSync(".").filter((f) => /^registry(-.+)?\.json$/.test(f) && f !== "registry-editor.json")) {
      const other = JSON.parse(readFileSync(file, "utf8")) as { items: { name: string }[] };
      for (const i of other.items) expect(names).not.toContain(i.name);
    }
  });
});
