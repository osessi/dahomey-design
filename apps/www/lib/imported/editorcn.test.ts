import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/editorcn.curation.json";
import registry from "../../registry-editorcn.json";
import meta from "./editorcn/meta.json";

const www = join(__dirname, "../..");
const dir = join(www, "registry/dahomey/editorcn");
const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
const files = walk(dir);
const demos = walk(join(www, "components/imported/demos/editorcn"));
const fr = curation.fr as Record<string, string[]>;

describe("editorcn import", () => {
  it("lists the editors and templates, each with a French title, its demo and a usage sub-section", () => {
    expect(meta.items.map((i) => i.slug).sort()).toEqual(["comment-box", "email-composer", "full-block-editor", "full-editor", "note-page", "rich-text-field", "simple-document-editor"]);
    for (const item of meta.items) {
      expect(fr[item.slug]?.[0]).toBe(item.title);
      expect(item.demo).toBe(true);
      expect(item.usage).toBeTruthy();
    }
    // The bases, extensions and the two Base UI parts install with them, unlisted.
    const names = registry.items.map((i) => i.name);
    for (const n of ["ed-editor", "ed-block-editor", "ed-table", "ed-popover", "ed-dropdown-menu"]) expect(names).toContain(n);
  });

  it("leaves the Mermaid extension out and depends on no mermaid package", () => {
    expect(registry.items.map((i) => i.name)).not.toContain("ed-mermaid");
    for (const f of files) expect(readFileSync(f, "utf8")).not.toMatch(/from ["']mermaid["']|import\(["']mermaid["']\)|extensions\/mermaid/);
    for (const item of registry.items) expect((item as { dependencies?: string[] }).dependencies ?? []).not.toContain("mermaid");
  });

  it("keeps the MIT notice, speaks French and has no frosted glass", () => {
    for (const f of files.filter((p) => /\.(tsx?|css)$/.test(p))) {
      const code = readFileSync(f, "utf8");
      expect(code).toContain("Copyright (c) 2026 Abdullah Mukadam. MIT licence.");
      expect(code).not.toMatch(/backdrop-blur/);
    }
    expect(readFileSync(join(dir, "editor/core/labels.ts"), "utf8")).toContain('boldControlLabel: "Gras"');
    expect(readFileSync(join(www, "../../THIRD_PARTY.md"), "utf8")).toContain("<!-- import-registry:editorcn -->");
  });

  it("shows neutral sample content: no real people, no stock photos", () => {
    for (const d of demos) expect(readFileSync(d, "utf8").replace(/\/\*\*[\s\S]*?\*\//, "").replace(/@\/registry\/dahomey\/editorcn\//g, "")).not.toMatch(/unsplash|Lovelace|Turing|Hopper|Torvalds|editorcn/);
  });
});
