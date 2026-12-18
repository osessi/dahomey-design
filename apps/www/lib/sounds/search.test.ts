import { describe, expect, it } from "vitest";
import { createSoundSearch } from "./search";
import type { SoundIndex } from "./types";

const sound = (slug: string, title: string, cat: number, en: string, fr: string) => ({ slug, title, desc: "", cat, pack: 0, file: "", ms: 100, bytes: 1000, peaks: "", en, fr });

const index: Pick<SoundIndex, "sounds" | "categories"> = {
  categories: [
    { id: "ui", en: "Interface", fr: "Interface", count: 2 },
    { id: "footsteps", en: "Footsteps", fr: "Pas", count: 1 },
    { id: "objects", en: "Objects", fr: "Objets", count: 1 },
    { id: "tabletop", en: "Cards and dice", fr: "Cartes et dés", count: 1 },
  ],
  sounds: [
    sound("click-001", "Click 001", 0, "click button tap", "clic cliquer bouton"),
    sound("error-002", "Error 002", 0, "error alert negative", "erreur alerte négatif"),
    sound("footstep-grass-000", "Footstep grass 000", 1, "footstep grass walk", "pas herbe marche"),
    sound("door-open-1", "Door open 1", 2, "door open creak", "porte ouvrir grincement"),
    sound("dice-throw-1", "Dice throw 1", 3, "dice throw", "dés lancer"),
  ],
};

const search = createSoundSearch(index);
const slugs = (q: string) => search(q)?.map((i) => index.sounds[i].slug);

describe("sound search", () => {
  it("returns null for an empty query", () => {
    expect(search("  ")).toBeNull();
  });

  it("finds by English name and keywords", () => {
    expect(slugs("door")).toEqual(["door-open-1"]);
    expect(slugs("click")).toEqual(["click-001"]);
  });

  it("finds by French words, with or without accents", () => {
    expect(slugs("porte")).toEqual(["door-open-1"]);
    expect(slugs("erreur")).toEqual(["error-002"]);
    expect(slugs("des")).toEqual(["dice-throw-1"]);
    expect(slugs("dés")).toEqual(["dice-throw-1"]);
    expect(slugs("herbe")).toEqual(["footstep-grass-000"]);
  });

  it("finds by category, in French or English", () => {
    expect(slugs("pas")).toEqual(["footstep-grass-000"]);
    expect(slugs("interface")).toEqual(["click-001", "error-002"]);
  });

  it("needs every word, and ranks name matches first", () => {
    expect(slugs("porte grincement")).toEqual(["door-open-1"]);
    expect(slugs("porte herbe")).toEqual([]);
    expect(slugs("cli")?.[0]).toBe("click-001");
  });
});
