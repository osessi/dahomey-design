import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import registry from "../../registry-ogimagecn.json";
import meta from "./ogimagecn/meta.json";

const www = join(__dirname, "../..");
const dir = join(www, "registry/dahomey/ogimagecn/og");
const files = readdirSync(dir).map((f) => join(dir, f));
const demos = readdirSync(join(www, "components/imported/demos/ogimagecn")).map((f) => join(www, "components/imported/demos/ogimagecn", f));

describe("ogimagecn import", () => {
  it("lists the card templates with French titles, demos and a usage sub-section; primitives install unlisted", () => {
    expect(meta.count).toBe(22);
    for (const item of meta.items) {
      expect(item.title).toMatch(/^Carte /);
      expect(item.demo).toBe(true);
      expect(item.usage).toBeTruthy();
    }
    const names = registry.items.map((i) => i.name);
    expect(names).toEqual(expect.arrayContaining(["og-badge", "og-brand-mark", "og-avatar"]));
    expect(names).not.toEqual(expect.arrayContaining(["og-owner", "og-shiori"]));
  });

  it("keeps the MIT notice and flattens decorative glows", () => {
    for (const f of files) {
      const code = readFileSync(f, "utf8");
      expect(code).toContain("Copyright (c) 2026 Shadcn Labs. MIT licence.");
      expect(code).not.toMatch(/radial-gradient|boxShadow: "0 (?:24px|-10px) 80px/);
    }
  });

  it("shows neutral French sample content", () => {
    for (const d of demos) expect(readFileSync(d, "utf8").replace(/\/\*\*[\s\S]*?\*\//, "").replace(/@\/registry\/dahomey\/ogimagecn\//g, "")).not.toMatch(/Ada Lovelace|Grace Hopper|ogimagecn|shadcn\.com|\$\d/);
  });
});
