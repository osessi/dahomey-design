import { describe, expect, it } from "vitest";
import ts from "typescript";
import { ILLU_COUNT } from "./count";
import { ENTRIES } from "./entries";
import { componentName, illuModuleSource, illuRegistryItem, recolorSvg } from "./export";
import { filterIllustrations, illuCounts } from "./filter";
import { illuItemResponse } from "./route";
import { readIlluIndex, readIlluSvg } from "./server";
import { ILLU_LIBRARIES, ILLU_SUBJECTS, LIBRARIES, type IlluIndexEntry } from "./types";

const OFFICIAL = /^https:\/\/(cdn\.prod\.website-files\.com|opendoodles\.s3-us-west-1\.amazonaws\.com|www\.dropbox\.com)\//;

describe("illustration catalogue data", () => {
  it("the sidebar count is the number of entries", () => {
    expect(ILLU_COUNT).toBe(ENTRIES.length);
  });

  it("every entry is unique, from an official source, pinned by its SHA-1, with French and English tags", () => {
    const seen = new Set<string>();
    for (const e of ENTRIES) {
      const id = `${e.lib}-${e.slug}`;
      expect(seen.has(id), id).toBe(false);
      seen.add(id);
      expect(e.slug, id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(ILLU_LIBRARIES, id).toContain(e.lib);
      expect(ILLU_SUBJECTS, id).toContain(e.subject);
      expect(e.sha1, id).toMatch(/^[0-9a-f]{40}$/);
      if (e.lib === "ira-design") expect(e.src, id).toMatch(/^(Outline\/(Characters|Objects)|Backgrounds)\/[\w .-]+\.svg$/);
      else expect(e.src, id).toMatch(OFFICIAL);
      expect(e.tags.length, id).toBeGreaterThanOrEqual(3);
      expect(e.tags, id).toEqual(e.tags.map((t) => t.toLowerCase()));
    }
  });

  it("IRA Design: only the outline set and flat backgrounds, never the gradient set", () => {
    const ira = ENTRIES.filter((e) => e.lib === "ira-design");
    expect(ira.some((e) => e.src.startsWith("Gradient") || e.src.startsWith("Examples"))).toBe(false);
    for (const left of ["Outline/Objects/lamp.svg", "Outline/Objects/motorcycle.svg", "Backgrounds/bg5.svg", "Backgrounds/bg14.svg", "Backgrounds/bg21.svg", "Backgrounds/bg22.svg"])
      expect(ira.map((e) => e.src)).not.toContain(left);
  });

  it("each library quotes its licence and links it", () => {
    for (const lib of Object.values(LIBRARIES)) {
      expect(lib.quote.length).toBeGreaterThan(20);
      expect(lib.licenceUrl).toMatch(/^https:\/\//);
      expect(["CC0 1.0", "MIT"]).toContain(lib.licence);
    }
  });
});

const entry = (patch: Partial<IlluIndexEntry> = {}): IlluIndexEntry => ({ lib: "open-doodles", slug: "lecture", title: "Lecture", subject: "personnages", tags: ["lecture", "reading"], file: "open-doodles-lecture", ratio: 1.333, ...patch });
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><defs><clipPath id="il-open-doodles-lecture-a"><path d="M0 0h10v10z"/></clipPath></defs><g clip-path="url(#il-open-doodles-lecture-a)"><path fill="#ff5678" d="M0 0h5v5z"/><path fill="#cf536d" d="M5 5h5v5z"/><path fill="#000" style="stroke:#ff5678" d="M1 1h1v1z"/></g></svg>';

/** Type-checks a generated module on its own (React types only). */
function compiles(code: string) {
  const out = ts.transpileModule(code, { reportDiagnostics: true, compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
  return out.diagnostics ?? [];
}

describe("illustration exports", () => {
  it("names the component after the library and the slug", () => {
    expect(componentName({ lib: "open-peeps", slug: "buste-10" })).toBe("OpenPeepsBuste10");
  });

  it("a React module that keeps the drawing, takes the accent, and gives each instance its own ids", () => {
    const code = illuModuleSource(entry({ accents: ["#ff5678", "#cf536d"] }), SVG);
    expect(compiles(code)).toEqual([]);
    expect(code).toContain('"use client"');
    expect(code).toContain("export function OpenDoodlesLecture");
    expect(code).toContain('const fill1 = accent ?? "#ff5678";');
    expect(code).toContain("fill={fill1}");
    expect(code).toContain("fill={fill2}");
    expect(code).toContain("stroke: fill1");
    expect(code).toContain('"url(#" + uid + "a)"');
    expect(code).toContain("Licence: CC0 1.0");
  });

  it("art without an accent stays as drawn, with no accent prop", () => {
    const code = illuModuleSource(entry({ lib: "open-peeps", slug: "buste-2", title: "Buste 2", file: "open-peeps-buste-2" }), '<svg viewBox="0 0 2 2"><path fill="#ff5678" d="M0 0h1v1z"/></svg>');
    expect(compiles(code)).toEqual([]);
    expect(code).not.toContain("accent");
    expect(code).toContain('fill="#ff5678"');
  });

  it("recolours only the listed accents", () => {
    const out = recolorSvg(SVG, ["#ff5678", "#cf536d"], "#238052", "#1b6440");
    expect(out).not.toMatch(/#ff5678|#cf536d/i);
    expect(out).toContain("#238052");
    expect(out).toContain("#1b6440");
    expect(recolorSvg(SVG, undefined, "#238052", "#1b6440")).toBe(SVG);
  });

  it("the registry item installs into components/dahomey/illustrations/<library>/", () => {
    const item = illuRegistryItem(entry(), SVG);
    expect(item.name).toBe("illu-open-doodles-lecture");
    expect(item.files[0].target).toBe("@components/dahomey/illustrations/open-doodles/lecture.tsx");
    expect(item.meta.license).toBe("CC0 1.0");
  });
});

describe("illustration filters", () => {
  const list = [
    entry(),
    entry({ lib: "open-peeps", slug: "buste-2", title: "Buste 2", subject: "bustes", tags: ["personne", "buste", "bonnet", "beanie"], file: "open-peeps-buste-2" }),
    entry({ lib: "ira-design", slug: "tasse-de-cafe", title: "Tasse de café", subject: "objets", tags: ["café", "tasse", "coffee", "cup"], file: "ira-design-tasse-de-cafe" }),
  ];
  it("search: French or English, without accents, every word", () => {
    expect(filterIllustrations(list, { lib: "all", subject: "all", query: "cafe" }).map((e) => e.slug)).toEqual(["tasse-de-cafe"]);
    expect(filterIllustrations(list, { lib: "all", subject: "all", query: "coffee cup" }).map((e) => e.slug)).toEqual(["tasse-de-cafe"]);
    expect(filterIllustrations(list, { lib: "all", subject: "all", query: "Pablo" }).map((e) => e.slug)).toEqual(["lecture", "buste-2"]);
    expect(filterIllustrations(list, { lib: "open-peeps", subject: "all", query: "" })).toHaveLength(1);
  });
  it("counts per library and subject follow the other filters", () => {
    const c = illuCounts(list, { lib: "all", subject: "objets", query: "" });
    expect(c.libs.find((l) => l.id === "ira-design")?.count).toBe(1);
    expect(c.libs.find((l) => l.id === "open-peeps")?.count).toBe(0);
    expect(c.subjects.find((s) => s.id === "bustes")?.count).toBe(1);
  });
});

describe("the built collection (pnpm illustrations)", () => {
  const index = readIlluIndex();
  it.runIf(index)("has every entry, with its file, and the accents only where the art may follow the theme", () => {
    expect(index!.total).toBe(ENTRIES.length);
    for (const e of index!.entries) {
      const svg = readIlluSvg(e);
      expect(svg, e.file).toMatch(/^<svg[\s>]/);
      expect(svg, e.file).not.toMatch(/gradient|<script|\son\w+=/i);
      if (e.accents) expect(e.lib).toBe("open-doodles");
    }
    expect(index!.entries.filter((e) => e.accents).length).toBeGreaterThan(20);
  });
  it.runIf(index)("serves /r/illu-<library>-<slug>.json for listed names only", async () => {
    const ok = illuItemResponse("illu-open-peeps-buste-2.json");
    expect(ok.status).toBe(200);
    const item = await ok.json();
    expect(compiles(item.files[0].content)).toEqual([]);
    expect(illuItemResponse("illu-open-peeps-nope.json").status).toBe(404);
    expect(illuItemResponse("illu-../etc.json").status).toBe(404);
  });
});
