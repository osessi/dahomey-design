import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/caliperui.curation.json";
import registry from "../../registry-caliperui.json";
import meta from "./caliperui/meta.json";

const read = (rel: string) => readFileSync(join(__dirname, "../../registry/dahomey/caliperui", rel), "utf8");
const files = (slug: string) => meta.items.find((i) => i.slug === slug)!.files.map(read).join("\n");
const styles = read("styles/caliper.css");

describe("Caliper UI import", () => {
  it("lists only free items, each with a French title and a usage sub-section", () => {
    const listed: Record<string, string> = curation.listed;
    const fr: Record<string, string[]> = curation.fr;
    expect(meta.count).toBe(Object.keys(listed).length);
    for (const item of meta.items) {
      expect(fr[item.slug]?.[0]).toBe(item.title);
      expect(item.usage).toBeTruthy();
    }
    expect(registry.items.every((i) => i.name.startsWith("caliperui-"))).toBe(true);
  });

  it("renames Caliper's tokens --cl-* and sets them from Dahomey's: no page token is overwritten, no drop shadow", () => {
    expect(styles).toMatch(/--cl-accent: var\(--primary\);/);
    expect(styles).toMatch(/--cl-surface: var\(--surface-1\);/);
    expect(styles).toMatch(/--cl-shadow-resting: none;/);
    expect(styles).not.toMatch(/^\s*--(?:background|foreground|accent|primary|border|muted|surface)\s*:/m);
    for (const item of meta.items) {
      const code = files(item.slug);
      expect(code).toContain("Copyright (c) 2026 Caliper UI. MIT licence.");
      expect(code).not.toMatch(/var\(--(?:accent|surface|elevated|raised|success|warning|brand)\)/);
    }
  });

  it("every part ships the stylesheet and its install note", () => {
    for (const item of registry.items) {
      expect(item.files.some((f) => f.path.endsWith("styles/caliper.css"))).toBe(true);
      expect(item.docs).toContain("caliper.css");
    }
  });
});
