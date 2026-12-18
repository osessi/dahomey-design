import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/kavynui.curation.json";
import provenance from "../../../../scripts/import-registry/sources/kavynui.provenance.json";
import registry from "../../registry-kavynui.json";
import meta from "./kavynui/meta.json";

const read = (rel: string) => readFileSync(join(__dirname, "../../registry/dahomey/kavynui", rel), "utf8");
const files = (slug: string) => meta.items.find((i) => i.slug === slug)!.files.map(read).join("\n");

describe("kavynUI import", () => {
  it("records the hash of every JSON it installs, with the licence statements", () => {
    const hashes: Record<string, { sha256: string }> = provenance.items;
    for (const item of registry.items) expect(hashes[item.name.replace(/^kavynui-/, "")]?.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(JSON.stringify(provenance.licence)).toContain("Open source, MIT.");
  });

  it("keeps the MIT notice in every file and lists curated items with French titles and a usage", () => {
    const fr: Record<string, string[]> = curation.fr;
    for (const item of meta.items) {
      expect(files(item.slug)).toContain("Copyright (c) kavynUI (kavynui.com). MIT licence.");
      expect(fr[item.slug]?.[0]).toBe(item.title);
      expect(item.usage).toBeTruthy();
    }
  });

  it("installs no kavynUI palette and reads Dahomey's tokens", () => {
    for (const item of registry.items as { css?: unknown; cssVars?: { light?: Record<string, string> } }[]) {
      expect(item.css).toBeUndefined();
      expect(item.cssVars?.light?.["--bg"]).toBeUndefined();
    }
    for (const item of meta.items) expect(files(item.slug)).not.toMatch(/var\(--(?:bg|panel2?|tx|acc|mute|faint)\)|backdrop-blur/);
  });

  it("shows neutral sample copy", () => {
    for (const item of meta.items) expect(files(item.slug)).not.toMatch(/Continue with GitHub|'Figma'|'Uber'|Swiggy|Google, Okta/);
  });
});
