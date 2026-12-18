import { describe, expect, it } from "vitest";
import { flagModuleSource } from "@/lib/flags/export";
import type { FlagEntry, FlagIndex } from "@/lib/flags/types";
import { logoModuleSource, logoRegistryItem } from "@/lib/logos/export";
import type { LogoEntry, LogoIndex } from "@/lib/logos/types";
import { transform } from "sucrase";

const LOGO_SOURCES: Pick<LogoIndex, "sources"> = {
  sources: [
    { id: "svgl", name: "SVGL", url: "https://svgl.app", repo: "https://github.com/pheralb/svgl", commit: "c".repeat(40), license: "MIT", copyright: "x", count: 1 },
    { id: "logoforge", name: "Logoforge", url: "https://logoforge.terravidhal.me", repo: "https://github.com/terravidhal/logoforge", commit: "d".repeat(40), license: "MIT", copyright: "x", count: 1 },
  ],
};

const SVG = {
  "evil-light": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><defs><linearGradient id="lg-evil-light-a"><stop offset="0" stop-color="#f00"/></linearGradient></defs><path fill="url(#lg-evil-light-a)" d="M0 0h24v24H0z"/></svg>`,
  "evil-dark": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#fff" d="M0 0h24v24H0z"/></svg>`,
} as Record<string, string>;

/** A logo whose texts try to close the comment and run code. */
const EVIL: LogoEntry = {
  slug: "evil",
  title: "Evil */ alert(1); /* <!-- -->  ",
  cats: [],
  url: "https://evil.example/*/",
  guidelines: "https://evil.example/brand*/;alert(2)//",
  source: 0,
  icon: 2,
  wordmark: 0,
  files: ["evil*/x.svg"],
  license: null,
};

/** The text of every block and line comment of a source. */
const comments = (source: string) => [...source.matchAll(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g)].map((m) => m[0]);

describe("comment injection", () => {
  it("logo notices cannot close their comment", () => {
    const source = logoModuleSource(LOGO_SOURCES, EVIL, (f) => SVG[f] ?? null);
    const block = comments(source).find((c) => c.startsWith("/*"))!;
    expect(block.match(/\*\//g)).toHaveLength(1);
    // Whatever the texts, the file compiles and does nothing but declare components.
    const js = transform(source, { transforms: ["typescript", "jsx"], jsxRuntime: "automatic" }).code;
    expect(js).not.toMatch(/^\s*alert\(/m);
    // The title is a string in code, never code.
    expect(source).toContain(`title = ${JSON.stringify(EVIL.title)}`);
  });

  it("flag notices cannot close their comment", () => {
    const index: Pick<FlagIndex, "sources"> = {
      sources: [{ id: "commons", name: "Wikimedia Commons", url: "https://commons.wikimedia.org", version: null, license: "Public domain", copyright: null, flags: 1 }],
    };
    const entry: FlagEntry = {
      id: "evil",
      kind: "organisation",
      fr: "Mal */ alert(1) /*",
      en: "Evil",
      continent: "world",
      region: null,
      shapes: { rect: "commons" },
      commons: { file: "x*/.svg", page: "https://commons.wikimedia.org/wiki/*/alert", license: "Public domain", author: "*/ alert(3) //" },
    };
    const source = flagModuleSource(index, entry, { id: "evil", name: entry.fr, rect: { viewBox: "0 0 640 480", body: "<path d=\"M0 0h1\"/>" } });
    const block = comments(source).find((c) => c.startsWith("/*"))!;
    expect(block.match(/\*\//g)).toHaveLength(1);
    const js = transform(source, { transforms: ["typescript"] }).code;
    expect(js).not.toMatch(/^\s*alert\(/m);
  });

  it("an invalid slug never becomes a file path", () => {
    expect(() => logoRegistryItem(LOGO_SOURCES, { ...EVIL, slug: "../evil" }, () => null)).toThrow(/invalid logo slug/);
  });
});

describe("the logo module", () => {
  it("switches its light and dark files with the .dark class, ids per instance", () => {
    const source = logoModuleSource(LOGO_SOURCES, { ...EVIL, title: "Evil" }, (f) => SVG[f] ?? null);
    expect(source.startsWith('"use client";')).toBe(true);
    expect(source).toContain("export function EvilLogo(");
    expect(source).toContain('join(className, "dark:hidden")');
    expect(source).toContain('join(className, "hidden dark:inline")');
    expect(source).toContain('fill={"url(#" + uid + "a)"}');
    expect(source).not.toContain("lg-evil-light-");
  });
});
