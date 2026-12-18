import { describe, expect, it } from "vitest";
import { brandKey, literalValue, readSvglData, slugify } from "../../../../scripts/logos/build.mjs";
import { cleanSvg, RefusedSvg, viewBoxOf } from "../../../../scripts/shared/svg-clean.mjs";

const SVGL_SAMPLE = `import type { iSVG } from "@/types/svg";

export const svgs: iSVG[] = [
  {
    title: "Devin",
    category: ["AI", "Devtool"],
    route: "/library/devin.svg",
    url: \`https://devin.ai/\`,
  },
  {
    title: "jcode",
    category: "AI",
    route: { light: "/library/jcode-light.svg", dark: "/library/jcode-dark.svg" },
    url: "https://jcode.sh/",
  },
];
`;

describe("SVGL data is read as data, never run", () => {
  it("reads the array of logos", () => {
    const data = readSvglData(SVGL_SAMPLE);
    expect(data).toEqual([
      { title: "Devin", category: ["AI", "Devtool"], route: "/library/devin.svg", url: "https://devin.ai/" },
      {
        title: "jcode",
        category: "AI",
        route: { light: "/library/jcode-light.svg", dark: "/library/jcode-dark.svg" },
        url: "https://jcode.sh/",
      },
    ]);
  });

  it("refuses anything that is not a literal", () => {
    const evil = [
      `export const svgs: iSVG[] = [{ title: process.exit(1) }];`,
      `export const svgs: iSVG[] = [{ title: \`\${globalThis.x}\` }];`,
      `export const svgs: iSVG[] = [{ get title() { return "x"; } }];`,
      `export const svgs: iSVG[] = [{ ["ti" + "tle"]: "x" }];`,
      `export const svgs: iSVG[] = [{ ...other }];`,
      `export const svgs: iSVG[] = [{ __proto__: { polluted: true } }];`,
      `export const svgs: iSVG[] = (() => [])();`,
      `export const svgs: iSVG[] = [];\nconsole.log("side effect");`,
      `import fs from "node:fs";\nexport const svgs: iSVG[] = [];`,
    ];
    for (const source of evil) expect(() => readSvglData(source), source).toThrow();
  });

  it("literalValue never builds a prototype from the data", () => {
    const value = literalValue({
      type: "ObjectExpression",
      properties: [{ type: "Property", kind: "init", key: { type: "Identifier", name: "a" }, value: { type: "Literal", value: 1 } }],
    } as never);
    expect(Object.getPrototypeOf(value)).toBe(Object.prototype);
    expect(value).toEqual({ a: 1 });
  });
});

describe("names", () => {
  it("slugs are lowercase ASCII words", () => {
    expect(slugify("Next.js")).toBe("next-js");
    expect(slugify("Café Société")).toBe("cafe-societe");
    expect(slugify("C++")).toBe("c-plus-plus");
    expect(slugify("Ruby on Rails")).toBe("ruby-on-rails");
  });

  it("the same brand matches across collections", () => {
    expect(brandKey("Adobe Photoshop")).toBe(brandKey("Photoshop"));
    expect(brandKey("Next.js")).toBe(brandKey("Next"));
    expect(brandKey("Linux")).not.toBe(brandKey("Arch Linux"));
  });
});

const refused = (svg: string) => {
  try {
    cleanSvg(svg, "lg-test");
    return null;
  } catch (error) {
    expect(error).toBeInstanceOf(RefusedSvg);
    return (error as Error).message;
  }
};

describe("imported SVG is cleaned and checked", () => {
  it("keeps the drawing and prefixes its ids", () => {
    const svg = cleanSvg(
      `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="g"><stop offset="0" stop-color="#f00"/><stop offset="1" stop-color="#00f"/></linearGradient></defs><rect width="24" height="24" rx="4" fill="url(#g)"/></svg>`,
      "lg-brand",
    );
    expect(svg).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 24 24">/);
    expect(svg).toContain('id="lg-brand-');
    expect(svg).toMatch(/fill="url\(#lg-brand-[a-z0-9]+\)"/);
    expect(svg).not.toContain('width="24" height="24" viewBox');
    expect(viewBoxOf(svg)).toEqual([0, 0, 24, 24]);
  });

  it("strips scripts and event handlers", () => {
    const svg = cleanSvg(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" onload="alert(1)"><script>alert(2)</script><path d="M0 0h10v10H0z" onclick="alert(3)" onmouseover="alert(4)"/></svg>`,
      "lg-x",
    );
    expect(svg).not.toMatch(/script|onload|onclick|onmouseover|alert/i);
    expect(svg).toContain("<path");
  });

  it("refuses foreignObject, javascript: and external references", () => {
    expect(
      refused(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><foreignObject><div xmlns="http://www.w3.org/1999/xhtml">x</div></foreignObject><path d="M0 0h1v1z"/></svg>`),
    ).toMatch(/foreignObject/);
    // A javascript: link is unwrapped: its drawing stays, the link goes.
    const unlinked = cleanSvg(
      `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 10 10"><a xlink:href="javascript:alert(1)"><path d="M0 0h1v1z"/></a></svg>`,
      "lg-x",
    );
    expect(unlinked).not.toMatch(/javascript|<a[\s>]/);
    expect(unlinked).toContain("<path");
    // Any other link refuses the file.
    expect(
      refused(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><a href="https://evil.example"><path d="M0 0h1v1z"/></a></svg>`),
    ).toMatch(/<a>/);
    expect(
      refused(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 10 10"><use xlink:href="javascript:alert(1)"/><path d="M0 0h1v1z"/></svg>`),
    ).toMatch(/reference/);
    expect(
      refused(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><use href="https://evil.example/x.svg#a"/><path d="M0 0h1v1z"/></svg>`),
    ).toMatch(/reference/);
    expect(
      refused(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><image href="https://evil.example/track.png" width="10" height="10"/></svg>`),
    ).toMatch(/reference/);
    expect(
      refused(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><path d="M0 0h1v1z" fill="url(https://evil.example/p.svg#x)"/></svg>`),
    ).toMatch(/url/);
    expect(
      refused(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><style>@import url(https://evil.example/a.css);.a{fill:red}</style><path class="a" d="M0 0h1v1z"/><path class="a" d="M2 2h1v1z"/></svg>`),
    ).not.toBeNull();
    expect(refused(`<!DOCTYPE svg [<!ENTITY x "y">]><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1">&x;</svg>`)).toMatch(/DTD/);
    expect(refused(`<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0h1v1z"/></svg>`)).toMatch(/viewBox/);
  });

  it("refuses CSS escapes and every fetching function (parser differentials)", () => {
    const svg = (inner: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10">${inner}<path class="a" d="M0 0h1v1z"/><path class="a" d="M2 2h1v1z"/></svg>`;
    const cases: Record<string, string> = {
      "escaped @import": svg(`<style>@\\69mport "https://evil.example/a.css";.a{fill:red}</style>`),
      "escaped javascript:": svg(`<style>.a{fill:red;background:java\\73cript:alert(1)}</style>`),
      "escaped url in a style attribute": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><path style="fill:u\\72l(https://evil.example/x)" d="M0 0h1v1z"/></svg>`,
      "escaped url in <style>": svg(`<style>.a{fill:u\\72l(https://evil.example/x)}</style>`),
      "spaced quoted url": svg(`<style>.a{fill:url(  "https://evil.example/x.svg#p" )}</style>`),
      "image-set": svg(`<style>.a{fill:red;mask:image-set("https://evil.example/m.png" 1x)}</style>`),
      "src()": svg(`<style>.a{fill:red;mask:src("https://evil.example/m.svg")}</style>`),
      "image()": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><path mask="image(https://evil.example/m.png)" d="M0 0h1v1z"/></svg>`,
      "url in an attribute after a local one": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><path fill="url(#a) url(https://evil.example/x)" d="M0 0h1v1z"/></svg>`,
      "@font-face": svg(`<style>@font-face{font-family:x;src:url(https://evil.example/f.woff)}.a{fill:red}</style>`),
      "attribute selector": svg(`<style>[class^=a]{fill:red}</style>`),
      "unknown property": svg(`<style>.a{fill:red;behavior:url(#x)}</style>`),
      "entity-encoded backslash": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><path style="fill:u&#92;72l(https://evil.example/x)" d="M0 0h1v1z"/></svg>`,
    };
    for (const [what, source] of Object.entries(cases)) expect(refused(source), what).not.toBeNull();
  });

  it("keeps local references and plain styles", () => {
    const svg = cleanSvg(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><defs><clipPath id="c"><path d="M0 0h5v5H0z"/></clipPath></defs><style>.a{fill:#f00;stroke:rgb(0,0,255)}</style><path class="a" clip-path="url(#c)" d="M0 0h1v1z"/><path class="a" d="M2 2h1v1z"/></svg>`,
      "lg-ok",
    );
    expect(svg).toMatch(/url\(#lg-ok-/);
  });

  it("keeps a data image, the only image allowed", () => {
    const svg = cleanSvg(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><image width="10" height="10" href="data:image/png;base64,iVBORw0KGgo="/></svg>`,
      "lg-x",
    );
    expect(svg).toContain('href="data:image/png;base64,');
  });
});
