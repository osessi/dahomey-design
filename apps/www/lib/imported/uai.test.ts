import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/uai.curation.json";
import registry from "../../registry-uai.json";
import meta from "./uai/meta.json";

const read = (rel: string) => readFileSync(join(__dirname, "../../registry/dahomey/uai", rel), "utf8");
const files = (slug: string) => meta.items.find((i) => i.slug === slug)!.files.map(read).join("\n");

describe("Uai import", () => {
  it("keeps the MIT notice in every file and lists curated items with French titles and a usage", () => {
    const fr: Record<string, string[]> = curation.fr;
    for (const item of meta.items) {
      expect(files(item.slug)).toContain("Copyright (c) 2026 Victor Mesquita. MIT licence.");
      expect(fr[item.slug]?.[0]).toBe(item.title);
      expect(item.usage).toBeTruthy();
    }
  });

  it("installs no Uai palette and no Brazil-specific payment item; primitives use the individual Radix packages", () => {
    const names = registry.items.map((i) => i.name);
    for (const banned of ["uai-pix-payment", "uai-boleto-payment", "uai-pix-automatico", "uai-cep-field"]) expect(names).not.toContain(banned);
    for (const item of registry.items) {
      expect(JSON.stringify(item.registryDependencies ?? [])).not.toMatch(/uai-theme/);
      expect(item.dependencies ?? []).not.toContain("radix-ui");
    }
    const utils = registry.items.find((i) => i.name === "uai-utils") as { css?: Record<string, unknown> } | undefined;
    expect(Object.keys(utils?.css ?? {})).toContain("@keyframes shimmer");
  });

  it("shows neutral sample copy: no real brands", () => {
    for (const item of meta.items) expect(files(item.slug)).not.toMatch(/Northwind|HubSpot|STRIPE_SECRET|Visa ending/);
  });
});
