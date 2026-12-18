import { PRIVATE_NAMES } from "@/lib/test/private-names";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import registry from "../../registry-blocks.json";
import { BLOCK_COUNT, BLOCK_FAMILIES, BLOCKS, countByFamily } from "./catalog";

const root = join(__dirname, "../..");

describe("blocks catalogue", () => {
  it("lists exactly the items of registry-blocks.json", () => {
    expect(BLOCKS.map((b) => b.slug).sort()).toEqual(registry.items.map((i) => i.name).sort());
    expect(BLOCK_COUNT).toBe(registry.items.length);
  });

  it("has at least one block in every family, and counts add up", () => {
    const counts = countByFamily();
    for (const f of BLOCK_FAMILIES) expect(counts[f], f).toBeGreaterThan(0);
    expect(Object.values(counts).reduce((a, b) => a + b, 0)).toBe(BLOCK_COUNT);
  });

  it("installs into components/dahomey/ui or components/dahomey/blocks, and ships every file it imports", () => {
    for (const item of registry.items) {
      const paths = item.files.map((f) => f.path);
      for (const file of item.files) {
        expect(existsSync(join(root, file.path)), file.path).toBe(true);
        expect(file.target, file.path).toBe(`@components/dahomey/${file.path.slice("registry/dahomey/ui/".length)}`);
        expect(file.target).toMatch(/^@components\/dahomey\/(ui|blocks)\//);
        const source = readFileSync(join(root, file.path), "utf8");
        for (const [, dep] of source.matchAll(/from "@\/components\/dahomey\/([^"]+)"/g)) {
          expect(paths.some((p) => p.replace(/\.tsx?$/, "") === `registry/dahomey/ui/${dep}`), `${item.name} needs ${dep}`).toBe(true);
        }
        if (/from "motion(\/react)?"/.test(source)) expect((item as { dependencies?: string[] }).dependencies, item.name).toContain("motion");
      }
    }
  });

  it("keeps the licence notice in every file adapted from third-party code", () => {
    for (const f of ["ui/focus-frame-button.tsx", "ui/icon-trail-button.tsx", "ui/slant-morph-button.tsx", "ui/loader-line-fold.tsx"])
      expect(readFileSync(join(root, "registry/dahomey/ui", f), "utf8"), f).toMatch(/StaticMania/);
    for (const f of ["blocks/ticket-footer.tsx", "ui/dga.ts"])
      expect(readFileSync(join(root, "registry/dahomey/ui", f), "utf8"), f).toMatch(/kedhareswer/);
  });

  it("puts \"use client\" before any notice: the shadcn CLI drops comments above the directive", () => {
    for (const item of registry.items)
      for (const file of item.files) {
        const source = readFileSync(join(root, file.path), "utf8");
        if (source.includes('"use client"')) expect(source.startsWith('"use client";'), file.path).toBe(true);
      }
  });

  it("carries no GSAP and no client copy", () => {
    for (const item of registry.items)
      for (const file of item.files) {
        const source = readFileSync(join(root, file.path), "utf8");
        expect(source, file.path).not.toMatch(/from "(@gsap\/react|gsap[^"]*)"/);
        expect(source, file.path).not.toMatch(PRIVATE_NAMES);
        expect(source, file.path).not.toMatch(/#f58327/i);
      }
  });
});
