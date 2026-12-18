import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import m49 from "../../../../scripts/flags/m49.json";
import type { FlagIndex } from "./types";

const dir = path.join(process.cwd(), "public/flags/data");
const present = existsSync(path.join(dir, "index.json"));

describe.skipIf(!present)("generated flag collection", () => {
  const index = JSON.parse(readFileSync(path.join(dir, "index.json"), "utf8")) as FlagIndex;
  const byId = new Map(index.flags.map((f) => [f.id, f]));

  it("every ISO 3166-1 country and territory, with its three codes", () => {
    // UN M49 lists 248 of them; Taiwan is the 249th.
    expect(Object.keys(m49)).toHaveLength(248);
    for (const code of [...Object.keys(m49), "tw"]) {
      const flag = byId.get(code);
      expect(flag, code).toBeDefined();
      expect(flag!.alpha2).toBe(code.toUpperCase());
      expect(flag!.alpha3).toMatch(/^[A-Z]{3}$/);
      expect(flag!.numeric).toMatch(/^\d{3}$/);
      expect(flag!.shapes.rect, code).toBe("flag-icons");
    }
    expect(index.iso).toBe(249);
    expect(byId.get("bj")).toMatchObject({ fr: "Bénin", en: "Benin", alpha3: "BEN", numeric: "204", continent: "africa", region: "western-africa" });
  });

  it("counts are real: total, kinds, continents, regions, sources", () => {
    expect(index.total).toBe(index.flags.length);
    expect(index.kinds.reduce((n, k) => n + k.count, 0)).toBe(index.total);
    expect(index.continents.reduce((n, c) => n + c.count, 0)).toBe(index.total);
    for (const k of index.kinds) expect(k.count, k.id).toBe(index.flags.filter((f) => f.kind === k.id).length);
    for (const r of index.regions) expect(r.count, r.id).toBe(index.flags.filter((f) => f.region === r.id).length);
    for (const s of index.sources) expect(s.flags, s.id).toBe(index.flags.filter((f) => Object.values(f.shapes).includes(s.id)).length);
    expect(index.total).toBeGreaterThan(500);
  });

  it("the groups the brief names are there", () => {
    for (const id of ["gb-eng", "gb-sct", "gb-wls", "gb-nir", "us-tx", "us-ca", "eu", "un", "african-union", "nato", "oif", "arab", "asean", "mercosur", "opec", "red-cross", "red-crescent", "olympic", "who", "unesco", "lgbt", "transgender", "ics-a", "ics-z"]) {
      expect(byId.has(id), id).toBe(true);
    }
    expect(index.flags.filter((f) => f.id.startsWith("us-") && f.kind === "subdivision").length).toBeGreaterThanOrEqual(51);
    expect(index.flags.filter((f) => f.kind === "signal")).toHaveLength(30);
  });

  it("ids are unique and safe, files exist, Commons files are public domain with their page", () => {
    const ids = new Set<string>();
    for (const flag of index.flags) {
      expect(flag.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(ids.has(flag.id)).toBe(false);
      ids.add(flag.id);
      expect(flag.fr && flag.en, flag.id).toBeTruthy();
      expect(Object.keys(flag.shapes).length, flag.id).toBeGreaterThan(0);
      for (const file of Object.keys(flag.shapes)) expect(existsSync(path.join(dir, "svg", file, `${flag.id}.svg`)), `${file}/${flag.id}`).toBe(true);
      if (Object.values(flag.shapes).includes("commons")) {
        expect(flag.commons?.license, flag.id).toBe("Public domain");
        expect(flag.commons?.page).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
      }
      if (flag.parent) expect(byId.has(flag.parent), flag.id).toBe(true);
    }
  });
});
