import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/pdfcn.curation.json";
import registry from "../../registry-pdfcn.json";
import meta from "./pdfcn/meta.json";

const www = join(__dirname, "../..");
const dir = join(www, "registry/dahomey/pdfcn");
const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
const files = walk(dir);
const demos = walk(join(www, "components/imported/demos/pdfcn"));
const fr = curation.fr as Record<string, string[]>;

describe("pdfcn import", () => {
  it("lists the documents, the useful components and the themes, each with a French title, a demo and a usage sub-section", () => {
    expect(meta.count).toBe(40);
    expect(meta.categories.map((c) => [c.id, c.count])).toEqual([
      ["factures", 6],
      ["rapports", 4],
      ["documents", 10],
      ["composants", 11],
      ["themes", 9],
    ]);
    for (const item of meta.items) {
      expect(fr[item.slug]?.[0]).toBe(item.title);
      expect(item.demo).toBe(true);
      expect(item.usage).toBeTruthy();
    }
    expect(meta.items.filter((i) => i.category === "factures").every((i) => i.usage === "co-factures")).toBe(true);
    // Low-level parts (text, page break…) install with the documents without being listed.
    const listed = new Set(meta.items.map((i) => i.name));
    expect(registry.items.filter((i) => !listed.has(i.name)).map((i) => i.name)).toEqual(expect.arrayContaining(["pdf-text", "pdf-page-break", "pdf-utils"]));
  });

  it("keeps the MIT notice in every file and the licence in THIRD_PARTY.md", () => {
    for (const f of files.filter((p) => /\.tsx?$/.test(p))) {
      const code = readFileSync(f, "utf8");
      expect(code).toContain("Copyright (c) 2026 Shadcn Labs. MIT licence.");
    }
    const thirdParty = readFileSync(join(www, "../../THIRD_PARTY.md"), "utf8");
    expect(thirdParty).toContain("<!-- import-registry:pdfcn -->");
    expect(thirdParty).toContain("Copyright (c) 2026 Shadcn Labs");
  });

  it("only installs the Takumi base and declares its renderer", () => {
    for (const item of registry.items.filter((i) => i.type !== "registry:theme" && i.files.some((f) => f.path.endsWith(".tsx")))) {
      expect(item.dependencies ?? []).toContain("takumi-pdf");
    }
    expect(files.some((f) => f.includes("forme"))).toBe(false);
  });

  it("shows neutral French sample content: no source brand, real company, person or dollar amount", () => {
    for (const f of [...demos, ...files.filter((p) => p.includes("/blocks/"))]) {
      const visible = readFileSync(f, "utf8").replace(/\/\*\*[\s\S]*?\*\//g, "");
      expect(visible).not.toMatch(/"pdfcn"|pdfcn\.(?:app|dev)|Acme|ShadCN|React Summit|Dan Abramov|Bosch|PayPal|\bStripe\b|UPS"|Nagpur|\(555\)/);
      expect(visible).not.toMatch(/\$\$\{|"\$\d/);
      expect(visible).not.toMatch(/\b(?:Bill To|Subtotal|Due Date|Page 1 of 1)\b/);
    }
  });

  it("lays every preview out on its sheet of paper", () => {
    for (const d of demos.filter((p) => !p.endsWith("pdf-sheet.tsx"))) {
      expect(readFileSync(d, "utf8")).toMatch(/<PdfSheet width=\{\d+\} height=\{\d+\} margin=\{\d+\}/);
    }
  });
});
