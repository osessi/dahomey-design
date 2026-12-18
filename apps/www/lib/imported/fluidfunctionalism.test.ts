import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/fluidfunctionalism.curation.json";
import registry from "../../registry-fluidfunctionalism.json";
import meta from "./fluidfunctionalism/meta.json";

const read = (rel: string) => readFileSync(join(__dirname, "../../registry/dahomey/fluidfunctionalism", rel), "utf8");
const allFiles = () => registry.items.flatMap((i) => i.files.map((f) => read(f.path.replace(/^registry\/dahomey\/fluidfunctionalism\//, "")))).join("\n");

describe("Fluid Functionalism import", () => {
  it("lists the kept items, each with a French title and a usage sub-section", () => {
    const listed: Record<string, string> = curation.listed;
    const fr: Record<string, string[]> = curation.fr;
    expect(meta.count).toBe(Object.keys(listed).length);
    for (const item of meta.items) {
      expect(fr[`${item.slug}-base`]?.[0]).toBe(item.title);
      expect(item.usage).toBe("f-cases");
    }
    expect(registry.items.every((i) => i.name.startsWith("fluid-"))).toBe(true);
  });

  it("gives every registry item of the source a decision: listed, installable part or excluded with a reason", () => {
    const decided = new Set([...Object.keys(curation.listed), ...curation.parts, ...Object.keys(curation.exclude)]);
    expect(decided.size).toBe(96);
    for (const [, [reason]] of Object.entries(curation.exclude)) expect(Object.keys(curation.excludeReasons)).toContain(reason);
  });

  it("draws hover, selection and focus with Dahomey tokens and keeps the licence notice", () => {
    const code = allFiles();
    expect(code).not.toMatch(/(?<![\w-])bg-(hover|active)(?![\w-])|#6B97FF|var\(--(fs|lh)-/);
    expect(code).toContain("Copyright (c) 2026 Micka Touillaud. MIT licence.");
  });
});
