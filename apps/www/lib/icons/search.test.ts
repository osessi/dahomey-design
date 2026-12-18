import { describe, expect, it } from "vitest";
import { createIconSearch, normalizeText } from "./search";
import type { IconSearchFile } from "./types";

const index = {
  list: ["arrow-right", "house", "calendar", "heart", "cloud-rain", "a-arrow-down"],
  cat: [0, 1, 2, 3, 4, 0],
  categories: [
    { id: "fleches", fr: "Flèches", en: "Arrows", count: 2 },
    { id: "batiments", fr: "Maison et bâtiments", en: "Home and buildings", count: 1 },
    { id: "temps", fr: "Temps et calendrier", en: "Time and calendar", count: 1 },
    { id: "formes", fr: "Formes et symboles", en: "Shapes and symbols", count: 1 },
    { id: "meteo", fr: "Météo", en: "Weather", count: 1 },
  ],
};

const keywords: IconSearchFile = {
  v: "test",
  words: ["arrow", "right", "house", "home", "calendar", "date", "heart", "love", "cloud", "rain", "a", "down"],
  fr: {
    arrow: ["flèche"],
    right: ["droite"],
    house: ["maison"],
    home: ["maison", "accueil"],
    calendar: ["calendrier", "agenda"],
    heart: ["cœur", "favori"],
    cloud: ["nuage"],
    rain: ["pluie"],
  },
  icons: [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9], [10, 0, 11]],
};

const engine = createIconSearch(index, keywords);
const names = (query: string) => (engine.search(query) ?? []).map((i) => index.list[i]);

describe("icon search", () => {
  it("normalises accents, case and ligatures", () => {
    expect(normalizeText("Flèche  DROITE")).toBe("fleche droite");
    expect(normalizeText("Cœur")).toBe("coeur");
    expect(normalizeText("Météo!")).toBe("meteo");
  });

  it("finds icons by English name and tags, by prefix", () => {
    expect(names("house")).toEqual(["house"]);
    expect(names("hom")).toEqual(["house"]);
    expect(names("love")).toEqual(["heart"]);
  });

  it("finds icons by French words, with or without accents", () => {
    expect(names("maison")).toEqual(["house"]);
    expect(names("flèche")).toEqual(["arrow-right", "a-arrow-down"]);
    expect(names("fleche")).toEqual(["arrow-right", "a-arrow-down"]);
    expect(names("cœur")).toEqual(["heart"]);
    expect(names("coeur")).toEqual(["heart"]);
    expect(names("Pluie")).toEqual(["cloud-rain"]);
  });

  it("finds a whole category by its French or English label", () => {
    expect(names("météo")).toEqual(["cloud-rain"]);
    expect(names("weather")).toEqual(["cloud-rain"]);
    expect(names("calendrier")).toEqual(["calendar"]);
  });

  it("needs every word of the query, in any language", () => {
    expect(names("flèche right")).toEqual(["arrow-right"]);
    expect(names("arrow pluie")).toEqual([]);
  });

  it("ranks the exact name first", () => {
    expect(names("arrow")[0]).toBe("arrow-right");
    expect(names("arrow right")[0]).toBe("arrow-right");
  });

  it("returns null for an empty query and nothing for an unknown word", () => {
    expect(engine.search("  ")).toBeNull();
    expect(names("zzz")).toEqual([]);
  });

  it("searches names before the keywords are loaded", () => {
    const light = createIconSearch(index);
    expect((light.search("cal") ?? []).map((i) => index.list[i])).toEqual(["calendar"]);
    expect((light.search("rain") ?? []).map((i) => index.list[i])).toEqual(["cloud-rain"]);
  });
});
