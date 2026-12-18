import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/fibo.curation.json";
import registry from "../../registry-fibo.json";
import meta from "./fibo/meta.json";

const read = (rel: string) => readFileSync(join(__dirname, "../../registry/dahomey/fibo", rel), "utf8");
const demos = join(__dirname, "../../components/imported/demos/fibo");

describe("fibo import", () => {
  it("lists only fibo's own components, each with a French title and a usage sub-section", () => {
    const fr: Record<string, string[]> = curation.fr;
    expect(meta.items.map((i) => i.slug).sort()).toEqual(Object.keys(curation.listed).sort());
    for (const item of meta.items) {
      expect(fr[item.slug]?.[0]).toBe(item.title);
      expect(item.usage).toBeTruthy();
    }
    const names = registry.items.map((i) => i.name);
    for (const theme of ["theme", "theme-mechanical", "theme-electrical", "voice-memo"]) expect(names).not.toContain(`fibo-${theme}`);
  });

  it("keeps the author's notice and ships no real people, no fibo mascot and no frosted bar", () => {
    for (const item of meta.items) {
      const code = item.files.map(read).join("\n");
      expect(code).toContain("Copyright (c) 2026 Tori Bryan. MIT licence.");
      expect(code.replace(/Copyright \(c\) 2026 Tori Bryan/g, "")).not.toMatch(/Lovelace|Turing|Hopper|Northwind|Tori Bryan/);
    }
    expect(read("ui/floating-nav.tsx")).toContain('default: "border border-border bg-popover",');
    const sticker = readFileSync(join(demos, "sticker-avatar.tsx"), "utf8");
    expect(sticker).toContain('src="/demo-media/avatars/bot-capsule.webp"');
  });
});
