import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { readSvglData } from "../../../../scripts/logos/build.mjs";
import { licenseRefusal } from "../../../../scripts/logos/simple-icons.mjs";
import { logoFiles, type LogoIndex } from "./types";

const dir = path.join(process.cwd(), "public/logos/data");
const present = existsSync(path.join(dir, "index.json"));

describe.skipIf(!present)("generated logo collection", () => {
  const index = JSON.parse(readFileSync(path.join(dir, "index.json"), "utf8")) as LogoIndex;
  const report = JSON.parse(readFileSync(path.join(dir, "report.json"), "utf8")) as { refused: string[] };

  it("counts are real: total, per source, per category", () => {
    expect(index.total).toBe(index.logos.length);
    expect(index.sources.reduce((n, s) => n + s.count, 0)).toBe(index.total);
    index.sources.forEach((s, i) => expect(s.count).toBe(index.logos.filter((l) => l.source === i).length));
    index.categories.forEach((c, i) => expect(c.count, c.id).toBe(index.logos.filter((l) => l.cats.includes(i)).length));
    expect(index.total).toBeGreaterThan(1200);
  });

  it("every SVGL logo is in, but the files the checks refused", () => {
    const svgl = readSvglData(
      readFileSync(path.join(process.cwd(), "../../node_modules/.cache/dahomey-sources", `pheralb_svgl_${index.sources[0].commit}`, "repo/src/data/svgs.ts"), "utf8"),
    );
    const refusedLogos = new Set(report.refused.filter((r) => r.startsWith("svgl ") && !/wordmark/.test(r)).map((r) => r.slice(5).split(/ (light|dark)?:/)[0].replace(/ (light|dark)$/, "")));
    expect(index.sources[0].count).toBe(svgl.length - refusedLogos.size);
    expect(report.refused.length).toBeLessThan(10);
  });

  it("slugs are unique and safe; each logo has its files, categories and https links", () => {
    const slugs = new Set<string>();
    for (const logo of index.logos) {
      expect(logo.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(slugs.has(logo.slug), logo.slug).toBe(false);
      slugs.add(logo.slug);
      expect(logo.cats.length, logo.slug).toBeGreaterThan(0);
      for (const file of logoFiles(logo)) expect(existsSync(path.join(dir, "svg", `${file}.svg`)), file).toBe(true);
      for (const url of [logo.url, logo.guidelines]) if (url) expect(url).toMatch(/^https?:\/\//);
      if (logo.source === 1) expect(["CC0-1.0", "public-domain", "CC0-1.0 + public-domain", "public-domain + CC0-1.0"]).toContain(logo.license?.file);
      if (logo.source === 2) {
        expect(logo.hex, logo.slug).toMatch(/^[0-9A-F]{6}$/);
        if (logo.license) expect(licenseRefusal({ license: { type: logo.license.file } }), logo.slug).toBeNull();
        expect(logo.files, logo.slug).toEqual([expect.stringMatching(/^[a-z0-9_]+\.svg$/)]);
      }
    }
  });

  it("Simple Icons: every icon is in, already in the collection, or left out for its licence", () => {
    const si = index.sources.findIndex((s) => s.id === "simple-icons");
    expect(si).toBe(2);
    const data = JSON.parse(
      readFileSync(path.join(process.cwd(), "../../node_modules/.cache/dahomey-sources", `simple-icons_simple-icons_${index.sources[si].commit}`, "repo/data/simple-icons.json"), "utf8"),
    ) as unknown[];
    const { simpleIcons } = report as unknown as {
      simpleIcons: { duplicates: string[]; licence: string[]; curated: Record<string, string[]>; unreadable: string[] };
    };
    const curated = Object.values(simpleIcons.curated).flat().length;
    expect(index.sources[si].count + simpleIcons.duplicates.length + simpleIcons.licence.length + curated + simpleIcons.unreadable.length).toBe(data.length);
    expect(index.sources[si].count).toBeGreaterThan(1500);
    // Brands with no place in a design library are never in.
    for (const title of ["4chan", "OnlyFans", "Betfair", "Jameson", "3M", "Air France", "BMW"]) {
      expect(index.logos.some((l) => l.source === si && l.title === title), title).toBe(false);
    }
    // Sorted into the collection's categories, « Outils et intégrations » among them.
    const at = index.categories.findIndex((c) => c.id === "integrations");
    expect(index.categories[at].fr).toBe("Outils et intégrations");
    const simple = index.logos.filter((l) => l.source === si);
    expect(simple.filter((l) => l.cats.includes(at)).length).toBeLessThan(simple.length / 4);
    expect(new Set(simple.flatMap((l) => l.cats)).size).toBeGreaterThan(30);
  });

  it("no served file holds a script, a handler or an outside reference", () => {
    for (const logo of [...index.logos.slice(0, 400), ...index.logos.filter((l) => l.source === 2)]) {
      for (const file of logoFiles(logo)) {
        const svg = readFileSync(path.join(dir, "svg", `${file}.svg`), "utf8");
        expect(svg, file).not.toMatch(/<script|<foreignObject|\son[a-z]+=|javascript:|href="(?!#|data:image\/)/i);
      }
    }
  });
});
