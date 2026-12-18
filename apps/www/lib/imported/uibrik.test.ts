import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/uibrik.curation.json";
import registry from "../../registry-uibrik.json";
import meta from "./uibrik/meta.json";

const read = (rel: string) => readFileSync(join(__dirname, "../../registry/dahomey/uibrik", rel), "utf8");
const files = (slug: string) => meta.items.find((i) => i.slug === slug)!.files.map(read).join("\n");
const demo = (slug: string) => readFileSync(join(__dirname, "../../components/imported/demos/uibrik", `${slug}.tsx`), "utf8");

describe("uibrik import", () => {
  it("lists only free items, each with a French title and a usage sub-section", () => {
    const listed: Record<string, string> = curation.listed;
    const fr: Record<string, string[]> = curation.fr;
    expect(meta.count).toBe(Object.keys(listed).length);
    for (const item of meta.items) {
      expect(fr[item.slug]?.[0]).toBe(item.title);
      expect(item.usage).toBeTruthy();
    }
    expect(registry.items.every((i) => i.name.startsWith("uibrik-"))).toBe(true);
  });

  it("uses lucide, never Tabler, keeps the licence notice and adds no squircle or GSAP package", () => {
    for (const item of meta.items) {
      const code = files(item.slug);
      expect(code).not.toMatch(/@tabler\/icons-react|@squircle\/|from ["']gsap/);
      expect(code).toContain("Copyright (c) 2026 uibrik. MIT licence.");
    }
    for (const item of registry.items) for (const d of item.dependencies ?? []) expect(d).not.toMatch(/^@squircle\/|^@tabler\/|^gsap|^@gsap\//);
  });

  it("shows neutral sample content: no uibrik-hosted portraits, no sample brands", () => {
    for (const item of meta.items) {
      const code = files(item.slug) + (item.demo ? demo(item.slug) : "");
      expect(code).not.toMatch(/uibrik\.com\/registry\//);
      expect(code).not.toMatch(/Ada Lovelace|Acme|Visa \d|PayPal|Apple Pay|github\.com\/vercel|"Google"/);
    }
  });

  it("draws no literal dark-mode colours and no decorative row tint gradient", () => {
    for (const item of meta.items) expect(files(item.slug)).not.toMatch(/dark:\[--[\w-]+:#/);
    expect(files("tactile-toggles")).not.toMatch(/linear-gradient\(to left, \$\{accent\}/);
  });
});
