import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { dropRussianBranches, stripRussian } from "../../../../scripts/import-registry/sources/gooseui.mjs";
import meta from "./gooseui/meta.json";
import registry from "../../registry-gooseui.json";

const dir = join(__dirname, "../../registry/dahomey/gooseui");
const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));

describe("GooseUI import", () => {
  it("keeps the English copy of the bilingual docs scenes", () => {
    expect(stripRussian('const c = { en, ru: { a: "Б", b: ["В", "{"] } }')).toBe("const c = { en, }");
    expect(stripRussian('const c = { en: { a: "x" }, ru: { a: "y" } }')).toBe('const c = { en: { a: "x" }, }');
    expect(dropRussianBranches('<p>{ru ? "Меню" : "Menu"}</p>')).toBe('<p>{"Menu"}</p>');
    expect(dropRussianBranches('const items = ru\n    ? ["А", "Б"]\n    : ["A", "B"]')).toBe('const items = ["A", "B"]');
    expect(dropRussianBranches('const l: "en" | "ru" = useLocale() === "ru" ? "ru" : "en"')).toBe('const l = "en" as const');
  });

  it("ships no Russian text, no stock media and no gold finish", () => {
    for (const file of walk(dir)) {
      const code = readFileSync(file, "utf8");
      expect(code, file).not.toMatch(/[Ѐ-ӿ]/);
      expect(code, file).not.toMatch(/["'`]\/(?:demo|videos|stories|avatars|images|screenshots)\//);
      expect(code, file).not.toMatch(/data-finish="gold"|finish="gold"/);
    }
  });

  it("lists the components with French titles; GooseUI's primitives install with them", () => {
    expect(meta.count).toBe(meta.items.length);
    expect(meta.items.find((i) => i.slug === "scratch-card")?.title).toBe("Carte à gratter");
    expect(meta.items.every((i) => i.usage)).toBe(true);
    const wizard = registry.items.find((i) => i.name === "gooseui-step-wizard")!;
    expect(wizard.registryDependencies?.some((d) => d.endsWith("/gooseui-input.json"))).toBe(true);
    expect(meta.items.some((i) => i.slug === "button")).toBe(false);
    expect(registry.items.some((i) => i.name === "gooseui-button")).toBe(true);
  });
});
