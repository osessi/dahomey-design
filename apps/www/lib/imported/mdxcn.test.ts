import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/mdxcn.curation.json";
import registry from "../../registry-mdxcn.json";
import meta from "./mdxcn/meta.json";

const www = join(__dirname, "../..");
const dir = join(www, "registry/dahomey/mdxcn");
const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
const files = walk(dir);
const demos = walk(join(www, "components/imported/demos/mdxcn"));
const fr = curation.fr as Record<string, string[]>;

describe("mdxcn import", () => {
  it("lists every visual component with a French title, its demo and a usage sub-section", () => {
    expect(meta.count).toBe(46);
    for (const item of meta.items) {
      expect(fr[item.slug]?.[0]).toBe(item.title);
      expect(item.demo).toBe(true);
      expect(item.usage).toBeTruthy();
    }
    // The frame installs with every item without being listed; MDX wiring and parser adapters are left out.
    expect(registry.items.map((i) => i.name)).toContain("mdx-graph-frame");
    expect(registry.items.map((i) => i.name)).not.toEqual(expect.arrayContaining(["mdx-mdx", "mdx-all", "mdx-graph-knap"]));
  });

  it("keeps the MIT notice in every file and the licence in THIRD_PARTY.md", () => {
    for (const f of files.filter((p) => /\.tsx?$/.test(p))) expect(readFileSync(f, "utf8")).toContain("Copyright (c) 2026 Keshav Bagaade. MIT licence.");
    const thirdParty = readFileSync(join(www, "../../THIRD_PARTY.md"), "utf8");
    expect(thirdParty).toContain("<!-- import-registry:mdxcn -->");
  });

  it("maps the --graph-* palette to Dahomey's tokens, on the site and in every install", () => {
    const css = readFileSync(join(www, "styles/mdxcn.css"), "utf8");
    expect(css).toContain("--graph-accent: color-mix(in oklab, var(--primary) 72%, var(--foreground))");
    expect(readFileSync(join(www, "app/globals.css"), "utf8")).toContain('@import "../styles/mdxcn.css";');
    for (const item of registry.items) {
      const vars = (item as { css?: Record<string, Record<string, string>> }).css?.[":root"];
      expect(vars?.["--graph-accent"]).toContain("var(--primary)");
      expect(JSON.stringify(item)).not.toMatch(/oklch\(0\.5 0\.18 255\)|oklch\(0\.7 0\.12 255\)/);
    }
  });

  it("speaks French: labels, months, weekdays and durations", () => {
    const code = files.map((f) => readFileSync(f, "utf8")).join("\n");
    expect(code).not.toMatch(/"January"|<span>Less<\/span>|label="Bill to"|\}d ago`|<\/span> required|add: "added"/);
    expect(code).toContain('"Janvier"');
    for (const d of demos) expect(readFileSync(d, "utf8").replace(/\/\*\*[\s\S]*?\*\//, "")).not.toMatch(/Acme|Paul Graham|mdxcn\.dev|"you:|<li>you:/);
  });
});
