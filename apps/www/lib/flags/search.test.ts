import { describe, expect, it } from "vitest";
import { createFlagSearch } from "./search";
import type { FlagEntry, FlagIndex } from "./types";

const flag = (id: string, fr: string, en: string, extra: Partial<FlagEntry> = {}): FlagEntry => ({
  id,
  kind: "country",
  fr,
  en,
  continent: "africa",
  region: "western-africa",
  shapes: { rect: "flag-icons" },
  ...extra,
});

const index: Pick<FlagIndex, "flags" | "regions" | "continents" | "kinds"> = {
  kinds: [
    { id: "country", en: "Countries and territories", fr: "Pays et territoires", count: 4 },
    { id: "subdivision", en: "Regions and states", fr: "Régions et États", count: 1 },
  ],
  continents: [
    { id: "africa", en: "Africa", fr: "Afrique", count: 3 },
    { id: "americas", en: "Americas", fr: "Amériques", count: 2 },
  ],
  regions: [
    { id: "western-africa", en: "Western Africa", fr: "Afrique occidentale", continent: "africa", count: 3 },
    { id: "northern-america", en: "Northern America", fr: "Amérique septentrionale", continent: "americas", count: 2 },
  ],
  flags: [
    flag("bj", "Bénin", "Benin", { alpha2: "BJ", alpha3: "BEN", numeric: "204" }),
    flag("ci", "Côte d’Ivoire", "Côte d'Ivoire", { alpha2: "CI", alpha3: "CIV", numeric: "384" }),
    flag("tg", "Togo", "Togo", { alpha2: "TG", alpha3: "TGO", numeric: "768" }),
    flag("us", "États-Unis", "United States", { alpha2: "US", alpha3: "USA", numeric: "840", continent: "americas", region: "northern-america" }),
    flag("us-tx", "Texas", "Texas", { kind: "subdivision", parent: "us", continent: "americas", region: "northern-america" }),
  ],
};
const search = createFlagSearch(index);
const ids = (q: string) => (search(q) ?? []).map((i) => index.flags[i].id);

describe("flag search", () => {
  it("by name, French or English, with or without accents", () => {
    expect(ids("benin")[0]).toBe("bj");
    expect(ids("Bénin")[0]).toBe("bj");
    expect(ids("etats unis")[0]).toBe("us");
    expect(ids("united states")[0]).toBe("us");
    expect(ids("cote d ivoire")[0]).toBe("ci");
  });

  it("by code: alpha-2, alpha-3, numeric and the collection's code", () => {
    expect(ids("bj")[0]).toBe("bj");
    expect(ids("BEN")[0]).toBe("bj");
    expect(ids("204")).toEqual(["bj"]);
    expect(ids("us-tx")[0]).toBe("us-tx");
    expect(ids("ustx")[0]).toBe("us-tx");
    expect(ids("CIV")[0]).toBe("ci");
  });

  it("a region is found by its country, and places by their names", () => {
    expect(ids("texas")).toEqual(["us-tx"]);
    expect(ids("etats-unis")).toEqual(["us", "us-tx"]);
    expect(ids("afrique occidentale")).toEqual(["bj", "ci", "tg"]);
    expect(ids("amerique")).toEqual(["us", "us-tx"]);
  });

  it("nothing for a word that matches nothing", () => {
    expect(ids("zzz")).toEqual([]);
    expect(search(" ")).toBeNull();
  });
});
