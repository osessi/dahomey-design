import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CHARTORY_TOKENS } from "../../../../scripts/import-registry/sources/chartory.mjs";
import meta from "./chartory/meta.json";
import registry from "../../registry-chartory.json";

describe("Chartory import", () => {
  it("draws with Dahomey's tokens: the chart colours follow --primary and the brand colours, areas are flat", () => {
    expect(CHARTORY_TOKENS["data-cat-1"]).toBe("var(--primary)");
    expect(CHARTORY_TOKENS["data-cat-2"]).toBe("var(--brand-2)");
    expect(CHARTORY_TOKENS["data-area-top"]).toBe(CHARTORY_TOKENS["data-area-bottom"]);
    const css = readFileSync(join(__dirname, "../../styles/chartory.css"), "utf8");
    expect(css).toContain("--chartory-composer-shell: var(--card);");
    expect(css).toContain("@keyframes cm-grow");
    expect(css).not.toMatch(/--chartory-neutral-\d+:/);
  });

  it("lists only free charts, each with a French title; the engine and plots install with them", () => {
    expect(meta.count).toBe(meta.items.length);
    expect(meta.items.find((i) => i.slug === "gantt")?.title).toBe("Diagramme de Gantt");
    expect(registry.items.some((i) => i.name === "chartory-theme")).toBe(false);
    const gantt = registry.items.find((i) => i.name === "chartory-gantt")!;
    expect(gantt.registryDependencies?.some((d) => d.endsWith("/chartory-core.json"))).toBe(true);
    expect(JSON.stringify(gantt)).not.toContain("@chartory/theme");
  });

  it("keeps sample copy neutral: no crypto tickers, real companies or people", () => {
    const sources = registry.items.flatMap((i) => i.files.map((f) => readFileSync(join(__dirname, "../..", f.path), "utf8"))).join("\n");
    expect(sources).not.toMatch(/\b(BTC|ETH|DOGE|Ethereum|Solana|STRIPE|ACME CORP)\b/);
  });
});
