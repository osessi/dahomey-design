import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/uiception.curation.json";
import registry from "../../registry-uiception.json";
import meta from "./uiception/meta.json";

const www = join(__dirname, "../..");
const include = curation.include as Record<string, { category: string; fr: string[] }>;
const code = registry.items.flatMap((i) => i.files.map((f) => readFileSync(join(www, f.path), "utf8"))).join("\n");

describe("uiception import", () => {
  it("lists only the curated blocks, each with a French title and a usage sub-section", () => {
    expect(meta.items.map((i) => i.slug).sort()).toEqual(Object.keys(include).sort());
    for (const item of meta.items) {
      expect(item.title).toBe(include[item.slug].fr[0]);
      expect(item.usage).toMatch(/^blocs-/);
    }
    // The chat a hero shows installs with it, without a card of its own.
    expect(registry.items.some((i) => i.name === "uiception-chat-bot")).toBe(true);
    expect(meta.items.some((i) => i.slug === "chat-bot")).toBe(false);
  });

  it("credits Jeffery Pippitt's MIT licence on every file", () => {
    for (const item of registry.items) expect(item.meta.licence).toBe("MIT, Copyright (c) 2026 Jeffery Pippitt");
    expect(code.match(/Copyright \(c\) 2026 Jeffery Pippitt/g)?.length).toBeGreaterThanOrEqual(registry.items.reduce((n, i) => n + i.files.filter((f) => /\.(tsx?|css)$/.test(f.path)).length, 0) - 2);
  });

  it("loads no font package, no picture from uiception.com and names no third-party product", () => {
    expect(code).not.toMatch(/from "geist|next\/font|uiception\.com\/images|block-media/);
    expect(code).not.toMatch(/Next\.js, Tailwind CSS, and shadcn|Acme|uiception 2\.0/);
    expect(code).not.toMatch(/\basChild\b/);
  });
});
