import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/panelui.curation.json";
import registry from "../../registry-panelui.json";
import meta from "./panelui/meta.json";

const read = (rel: string) => readFileSync(join(__dirname, "../../registry/dahomey/panelui", rel), "utf8");
const files = (slug: string) => meta.items.find((i) => i.slug === slug)!.files.map(read).join("\n");
const demo = (slug: string) => readFileSync(join(__dirname, "../../components/imported/demos/panelui", `${slug}.tsx`), "utf8");

describe("PanelUI import", () => {
  it("lists the kept web components, each with a French title and a usage sub-section", () => {
    const listed: Record<string, string> = curation.listed;
    const fr: Record<string, string[]> = curation.fr;
    expect(meta.count).toBe(Object.keys(listed).length);
    for (const item of meta.items) {
      expect(fr[item.slug]?.[0]).toBe(item.title);
      expect(item.usage).toBeTruthy();
    }
    expect(registry.items.every((i) => i.name.startsWith("panelui-"))).toBe(true);
  });

  it("draws its status roles with Dahomey tokens, without glows, and keeps the licence notice", () => {
    for (const item of meta.items) {
      const code = files(item.slug);
      expect(code).not.toMatch(/(?<![\w-])(bg|text|border|ring|fill|stroke)-(success|warning|info)(?![\w-])|var\(--(success|warning|info)\)/);
      expect(code).not.toMatch(/shadow-\[0_0_\d+px/);
      expect(code).toContain("Copyright (c) 2026 Khalid Abdi. MIT licence.");
    }
  });

  it("uses lucide icons and neutral people in its previews, never Hugeicons or a real portrait", () => {
    for (const item of meta.items) if (item.demo) expect(demo(item.slug)).not.toMatch(/@hugeicons|githubusercontent|name: 'Khalid/);
  });
});
