import { describe, expect, it } from "vitest";
import { mapTautTokens } from "../../../../scripts/import-registry/sources/taut.mjs";
import meta from "./taut/meta.json";
import registry from "../../registry-taut.json";

describe("Taut UI import", () => {
  it("maps Taut's status tokens onto Dahomey's", () => {
    expect(mapTautTokens('"bg-success text-success-foreground dark:text-info"')).toBe('"bg-brand-3 text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))] dark:text-brand-2"');
    expect(mapTautTokens('"bg-destructive-container text-destructive-container-foreground"')).toBe('"bg-destructive/12 text-destructive"');
    expect(mapTautTokens("color: var(--color-warning)")).toBe("color: var(--primary)");
  });

  it("lists only the particles, each with a French title; Taut's components install with them", () => {
    expect(meta.count).toBe(meta.items.length);
    expect(meta.items.every((i) => i.slug.startsWith("p-"))).toBe(true);
    expect(meta.items.find((i) => i.slug === "p-button-1")?.title).toBe("Bouton à pression élastique");
    const button = registry.items.find((i) => i.name === "taut-p-button-1")!;
    expect(button.registryDependencies?.some((d) => d.endsWith("/taut-button.json"))).toBe(true);
    expect(registry.items.some((i) => i.name === "taut-ripple")).toBe(true);
    expect(registry.items.some((i) => i.name === "taut-utils")).toBe(false);
  });
});
