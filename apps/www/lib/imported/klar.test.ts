import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { KLAR_TOKENS, mapKlarTokens } from "../../../../scripts/import-registry/sources/klar.mjs";
import meta from "./klar/meta.json";
import registry from "../../registry-klar.json";

// Each file's licence header names Klar (the MIT notice): only the code after it is checked.
const sources = () =>
  registry.items
    .flatMap((i) => i.files.map((f) => readFileSync(join(__dirname, "../..", f.path), "utf8").replace(/^(?:"use client";\s*)?\/\*\*[\s\S]*?\*\/\n/, "")))
    .join("\n");

describe("Klar import", () => {
  it("draws with Dahomey's tokens, never Klar's", () => {
    expect(KLAR_TOKENS.accent).toBe("var(--primary)");
    expect(KLAR_TOKENS.violet).toBe("var(--brand-2)");
    expect(mapKlarTokens('className="text-fg-3 bg-surface-2 border-border-strong fill-accent"')).toBe('className="text-muted-foreground bg-surface-2 border-input fill-primary"');
    const code = sources();
    expect(code).not.toMatch(/(?<![\w-])(?:bg|text|fill|stroke|border)-(?:fg(?:-[234])?|accent|blue|violet|teal|green|red|amber|orange|panel|outer|invert)(?![\w-])/);
    expect(code).not.toMatch(/var\(--(?:fg|accent|blue|red|green|amber|violet|shadow-pop)\b/);
    expect(code).not.toMatch(/backdrop-blur|klar-charts\/theme\.css/);
  });

  it("lists the charts and dashboards with French titles; the kit and scenes install with them", () => {
    expect(meta.count).toBe(meta.items.length);
    expect(meta.items.filter((i) => i.slug.startsWith("dashboard-"))).toHaveLength(12);
    expect(meta.items.some((i) => i.slug === "basic-line")).toBe(false);
    expect(registry.items.find((i) => i.name === "klar-theme")?.dependencies ?? []).not.toContain("klar-charts");
    const chart = registry.items.find((i) => i.name === "klar-sci-kaplan-meier")!;
    expect(chart.registryDependencies?.some((d) => d.endsWith("/klar-theme.json"))).toBe(true);
  });

  it("keeps sample copy neutral: no brand marks, crypto assets or real platforms", () => {
    const code = sources();
    expect(code).not.toMatch(/\b(GitHub|Bitcoin|YouTube|Salesforce|Postgres|Chevron|Procter|Goldsack)\b|'(?:BTC|ETH|MSTR)'/);
  });
});
