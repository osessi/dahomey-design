import { describe, expect, it } from "vitest";
import { getItem, getItems } from "@/lib/registry";
import { PRESETS } from "@/lib/theme/presets";
import registry from "@/registry.json";
import { itemUrl } from "@/lib/site/install";
import { buildPrompt, buildRegistryPrompt } from "./prompt-builder";

const button = getItem("button")!;

describe("buildPrompt", () => {
  const palette = PRESETS.kente.dark;

  it("names the registry item", () => {
    expect(buildPrompt(button, palette)).toContain("@dahomey/button");
  });

  it("contains the three hex colours of the palette", () => {
    const prompt = buildPrompt(button, { primary: "#123456", brand2: "#abcdef", brand3: "#0f0f0f" });
    expect(prompt).toContain("#123456");
    expect(prompt).toContain("#abcdef");
    expect(prompt).toContain("#0f0f0f");
  });

  it("lists the variants of the item", () => {
    const prompt = buildPrompt(button, palette);
    for (const variant of ["primary", "secondary", "tonal", "silver", "soft", "link"]) {
      expect(prompt).toContain(variant);
    }
  });

  it("tells how to declare the @dahomey registry when it is missing", () => {
    const prompt = buildPrompt(button, palette);
    expect(prompt).toContain("components.json");
    expect(prompt).toContain(`"registries": { "@dahomey": "${registry.homepage}/r/{name}.json" }`);
    expect(prompt.indexOf("registries")).toBeLessThan(prompt.indexOf("shadcn@latest add"));
  });

  it("gives the full-URL form, which needs no setup", () => {
    expect(buildPrompt(button, PRESETS.kente.dark)).toContain(itemUrl("button"));
  });

  it("asks for no shadow and no gradient", () => {
    expect(buildPrompt(button, palette)).toContain("sans ombre ni dégradé");
  });

  it("builds a prompt for every registry item", () => {
    for (const item of getItems()) {
      const prompt = buildPrompt(item, palette);
      expect(prompt).toContain(`@dahomey/${item.name}`);
      expect(prompt).toContain(palette.primary);
    }
  });
});

describe("buildRegistryPrompt", () => {
  it("declares the registry, points at its index and carries the palette", () => {
    const prompt = buildRegistryPrompt({ primary: "#123456", brand2: "#abcdef", brand3: "#0f0f0f" });
    expect(prompt).toContain(`"registries": { "@dahomey": "${registry.homepage}/r/{name}.json" }`);
    expect(prompt).toContain(`${registry.homepage}/llms.txt`);
    expect(prompt).toContain(`${registry.homepage}/llms-full.txt`);
    expect(prompt).toContain("search @dahomey");
    expect(prompt).toContain("shadcn@latest add @dahomey/<nom>");
    for (const hex of ["#123456", "#abcdef", "#0f0f0f"]) expect(prompt).toContain(hex);
  });
});
