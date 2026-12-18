import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/quill.curation.json";
import provenance from "../../../../scripts/import-registry/sources/quill.provenance.json";
import registry from "../../registry-quill.json";
import meta from "./quill/meta.json";

const www = join(__dirname, "../..");
const include = curation.include as Record<string, { category: string; fr: string[] }>;
const NOTICE = "No licence published by the author; imported with the owner's decision of 7 Dec 2026, author credited: Craftwell, https://www.quilldesignsystem.com";

describe("Quill import", () => {
  it("lists only the curated items, each with a demo, a French title and a usage sub-section", () => {
    expect(meta.items.map((i) => i.slug).sort()).toEqual(Object.keys(include).sort());
    for (const item of meta.items) {
      expect(item.demo).toBe(true);
      expect(item.title).toBe(include[item.slug].fr[0]);
      expect(item.usage).toBeTruthy();
    }
  });

  it("credits Craftwell with the no-licence notice and shadcn's popover with its MIT notice", () => {
    expect(meta.licence.spdx).toBe("none");
    for (const item of registry.items) {
      const shadcn = item.name === "quill-popover";
      expect(item.meta.licence).toBe(shadcn ? "MIT, Copyright (c) 2023 shadcn" : NOTICE);
      for (const f of item.files) expect(readFileSync(join(www, f.path), "utf8")).toContain(shadcn ? "Copyright (c) 2023 shadcn. MIT licence." : NOTICE);
    }
  });

  it("records a SHA-256 for the index and every item JSON read", () => {
    expect(provenance.index.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(Object.keys(provenance.items)).toHaveLength(provenance.index.items);
    for (const entry of Object.values(provenance.items)) expect(entry.sha256).toMatch(/^[0-9a-f]{64}$/);
  });

  it("drops Quill's theme and flattens its AI gradient", () => {
    for (const item of registry.items) {
      for (const f of item.files) {
        const code = readFileSync(join(www, f.path), "utf8");
        expect(code).not.toMatch(/linearGradient|ai-wash|ai-shimmer|ai-line|--ai-(from|via|to)|Fraunces|shadow-md/);
      }
    }
    expect(registry.items.some((i) => i.name === "quill-quill")).toBe(false);
  });
});
