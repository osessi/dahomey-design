import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import fr from "@/messages/fr.json";
import { DEFAULT_LOCALE, isLocale, LOCALE_INFO, LOCALES, localizedPath, stripLocale } from "./locales";
import taxonomy from "@/lib/usage/taxonomy.json";
import { lookup } from "./labels";
import { languageAlternates } from "./metadata";
import { loadMessages, withFallback } from "./messages";

type Tree = { [key: string]: string | Tree };
const flat = (tree: Tree, prefix = ""): [string, string][] =>
  Object.entries(tree).flatMap(([key, value]) => (typeof value === "string" ? [[prefix + key, value] as [string, string]] : flat(value, `${prefix}${key}.`)));
const read = (locale: string) => JSON.parse(readFileSync(new URL(`../messages/${locale}.json`, import.meta.url), "utf8")) as Tree;
// Placeholders ({count}) and rich-text tags (<b>) a translation must keep.
const slots = (text: string) =>
  [...new Set([...text.matchAll(/\{([A-Za-z0-9_]+)(?:\}|, (?:plural|select))/g), ...text.matchAll(/<\/?([a-z0-9]+)>/g)].map((m) => (m[0].startsWith("<") ? m[0] : `{${m[1]}}`)))].sort();

describe("languages", () => {
  it("are the fourteen of the roadmap, French first and default, Arabic right-to-left", () => {
    expect(LOCALES).toEqual(["fr", "en", "es", "pt", "de", "it", "ar", "zh", "ja", "hi", "sw", "yo", "ha", "fon"]);
    expect(DEFAULT_LOCALE).toBe("fr");
    expect(LOCALES.filter((l) => LOCALE_INFO[l].dir === "rtl")).toEqual(["ar"]);
  });

  it("keep French URLs unprefixed and prefix the others", () => {
    expect(localizedPath("/docs", "fr")).toBe("/docs");
    expect(localizedPath("/", "en")).toBe("/en");
    expect(localizedPath("/collections/beui", "fon")).toBe("/fon/collections/beui");
    expect(stripLocale("/ar/docs/components/button")).toEqual({ locale: "ar", path: "/docs/components/button" });
    expect(stripLocale("/docs")).toEqual({ locale: "fr", path: "/docs" });
    expect(isLocale("fon")).toBe(true);
    expect(isLocale("docs")).toBe(false);
  });

  it("list every language as an hreflang alternate, with x-default on the French page", () => {
    const { canonical, languages } = languageAlternates("/docs", "zh");
    expect(canonical).toBe("/zh/docs");
    expect(Object.keys(languages ?? {})).toHaveLength(LOCALES.length + 1);
    expect(languages).toMatchObject({ fr: "/docs", "zh-Hans": "/zh/docs", fon: "/fon/docs", "x-default": "/docs" });
  });
});

describe("messages", () => {
  // Navigation tables (labels, navIds) are checked apart: they hold only the entries a language translates.
  const nav = (key: string) => key.startsWith("labels.") || key.startsWith("navIds.");
  const source = flat(fr as unknown as Tree).filter(([key]) => !nav(key));
  // Strings a language does not carry yet: the site shows the French text there (loadMessages).
  const PENDING: Partial<Record<string, string[]>> = Object.fromEntries(
    ["sw", "yo", "ha", "fon"].map((l) => [
      l,
      ["site.", "home.chapter", "home.hero.", "home.catalogue.", "home.signatures.", "home.how.", "home.themes.", "home.pro.", "home.journey.", "home.demo.", "home.themePanel.", "home.plans.", "home.closing.", "home.sig.live", "home.sig.resume", "home.sig.freeze"],
    ]),
  );

  for (const locale of LOCALES.filter((l) => l !== "fr")) {
    it(`${locale}: every French string is translated, with the same placeholders and tags`, () => {
      const own = new Map(flat(read(locale)));
      const pending = PENDING[locale] ?? [];
      for (const [key, text] of source) {
        if (!own.has(key) && pending.some((p) => key.startsWith(p))) continue;
        expect(own.has(key), `${locale} misses ${key}`).toBe(true);
        expect(slots(own.get(key) ?? ""), `${locale} ${key}`).toEqual(slots(text));
      }
      for (const key of own.keys()) if (!nav(key)) expect(source.some(([k]) => k === key), `${locale} has unknown ${key}`).toBe(true);
    });
  }

  it("never carry a machine-translation or review notice", () => {
    for (const locale of LOCALES) {
      const text = readFileSync(new URL(`../messages/${locale}.json`, import.meta.url), "utf8");
      expect(text).not.toMatch(/traduction automatique|machine translation|machine-translated|google translate|auto-?translated/i);
    }
  });

  it("fall back to French for a key a language does not have yet", async () => {
    expect(withFallback({ a: "fr", b: { c: "fr" } }, { b: { c: "en" } })).toEqual({ a: "fr", b: { c: "en" } });
    const en = await loadMessages("en");
    expect(en.site.header.catalogue).toBe("Catalogue");
    expect(Object.keys(en)).toEqual(expect.arrayContaining(Object.keys(fr)));
  });

  it("translate the sidebar labels by their French text, so a new tree plugs into the same table", () => {
    const labels = read("en").labels as Record<string, string>;
    expect(labels["Isométriques"]).toBe("Isometrics");
    expect(labels["Démarrer"]).toBe("Get started");
    for (const locale of LOCALES.filter((l) => l !== "fr")) {
      const own = read(locale).labels as Record<string, string>;
      expect(Object.keys(own).sort(), locale).toEqual(Object.keys(labels).sort());
    }
  });

  it("look a navigation node up by its stable id first, then by its French label", () => {
    const label = lookup({ labels: { Interrupteurs: "Switches (by text)" }, navIds: { "f-interrupteurs": "Switches" } });
    expect(label("Interrupteurs", "f-interrupteurs")).toBe("Switches");
    expect(label("Interrupteurs")).toBe("Switches (by text)");
    expect(label("Avatar Dù", "dh-avatar-du")).toBe("Avatar Dù");
  });

  it("name every node of the usage tree (universes, sections, sub-sections) by its id in every language", () => {
    const ids = [...taxonomy.universes.map((u) => u.id), taxonomy.sources.id, ...taxonomy.sections.flatMap((s) => [s.id, ...s.subs.map((x) => x.id)])];
    for (const locale of LOCALES.filter((l) => l !== "fr")) {
      const navIds = read(locale).navIds as Record<string, string>;
      for (const id of ids) expect(navIds[id], `${locale} ${id}`).toBeTruthy();
    }
  });

  it("redirect the old family pages under every language prefix", () => {
    const config = readFileSync(new URL("../next.config.ts", import.meta.url), "utf8");
    expect(config).toContain(`/:locale(${LOCALES.filter((l) => l !== "fr").join("|")})/collections/effets-ascii`);
  });
});
