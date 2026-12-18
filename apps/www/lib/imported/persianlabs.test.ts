import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/persianlabs.curation.json";
import registry from "../../registry-persianlabs.json";
import meta from "./persianlabs/meta.json";

const www = join(__dirname, "../..");
const include = curation.include as Record<string, { category: string; fr: string[] }>;
const NOTICE = "No licence published by the author; imported with the owner's decision of 7 Dec 2026, author credited: PersianLabs (Taymaz Akbari), https://github.com/persianlabs/ui";

describe("PersianLabs/ui import", () => {
  it("lists only the curated components, each with a demo, a French title and a usage sub-section", () => {
    expect(meta.items.map((i) => i.slug).sort()).toEqual(Object.keys(include).sort());
    for (const item of meta.items) {
      expect(item.demo).toBe(true);
      expect(item.title).toBe(include[item.slug].fr[0]);
      expect(item.usage).toBeTruthy();
    }
  });

  it("credits the author with the no-licence notice, never an invented licence", () => {
    expect(meta.licence.spdx).toBe("none");
    for (const item of registry.items) {
      expect(item.meta.licence).toBe(NOTICE);
      for (const f of item.files) {
        const code = readFileSync(join(www, f.path), "utf8");
        expect(code).toContain(NOTICE);
        expect(code).not.toMatch(/MIT licence/);
      }
    }
  });

  it("leaves out the Iran-only pieces and the primitives", () => {
    for (const slug of ["national-id-input", "plate-input", "bank-input", "iran-map-picker", "toman-icon", "button", "dialog"]) expect(meta.items.some((i) => i.slug === slug)).toBe(false);
  });

  it("draws the receipt printer flat on Dahomey surfaces, with French demo copy", () => {
    const printer = readFileSync(join(www, "registry/dahomey/persianlabs/ui/receipt-printer.tsx"), "utf8");
    expect(printer).not.toMatch(/shadow-\[|gradient|#292825|emerald-/);
    const demo = readFileSync(join(www, "components/imported/demos/persianlabs/receipt-printer.tsx"), "utf8").replace(/\/\*\*[\s\S]*?\*\//, "");
    expect(demo).toContain("Commande validée");
    expect(demo).not.toMatch(/VISA|https?:\/\/|\$/);
  });
});
