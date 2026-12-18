import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { mapGeturuiTokens } from "../../../../scripts/import-registry/sources/geturui.mjs";
import meta from "./geturui/meta.json";
import registry from "../../registry-geturui.json";

// Each file's licence header names GetUrUI and geturui.com (the MIT notice): only the code after it is sample copy.
const sources = () =>
  registry.items
    .flatMap((i) => i.files.map((f) => readFileSync(join(__dirname, "../..", f.path), "utf8").replace(/^(?:"use client";\s*)?\/\*\*[\s\S]*?\*\/\n/, "")))
    .join("\n");

describe("GetUrUI import", () => {
  it("draws with Dahomey's tokens, never GetUrUI's", () => {
    expect(mapGeturuiTokens('className="bg-surface-raised text-ink-muted border-border-strong bg-volt-soft text-on-volt"')).toBe(
      'className="bg-surface-2 text-muted-foreground border-foreground/30 bg-primary/12 text-primary-foreground"',
    );
    const code = sources();
    expect(code).not.toMatch(/(?<![\w-])(?:bg|text|border|fill|stroke)-(?:ink|volt|ember|surface-raised|surface-sunken)(?![\w-])/);
    expect(code).not.toMatch(/var\(--(?:volt|ember|ink|focus-ring|ease-spring)/);
    expect(code).not.toMatch(/shadow-glow|backdrop-blur|font-display/);
  });

  it("lists only free items with French titles; primitives install with them, the theme item never", () => {
    expect(meta.count).toBe(meta.items.length);
    for (const item of meta.items) expect(item.title).not.toMatch(/·/);
    expect(registry.items.some((i) => i.name === "geturui-theme")).toBe(false);
    expect(JSON.stringify(registry)).not.toContain("geturui-pro");
    const hero = registry.items.find((i) => i.name === "geturui-hero-section")!;
    expect(hero.registryDependencies?.some((d) => d.endsWith("/geturui-button.json"))).toBe(true);
  });

  it("keeps sample copy neutral: no brands, source name or real tools", () => {
    expect(sources()).not.toMatch(/\b(GetUrUI|GitHub|Slack|Figma|Jira|Okta|Northwind|Storybook|Android|iOS)\b/);
    expect(sources()).not.toMatch(/geturui\.com/i);
  });
});
