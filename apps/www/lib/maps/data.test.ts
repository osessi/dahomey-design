import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { mapBj } from "@/registry/dahomey/ui/maps/data/bj";
import { mapWestAfrica } from "@/registry/dahomey/ui/maps/data/west-africa";
import { mapWorld } from "@/registry/dahomey/ui/maps/data/world";
import { decodeMap, regionsOf } from "@/registry/dahomey/ui/maps/map-core";
import { MAP_COUNT, MAP_KIND_COUNTS } from "./count";
import { MAP_ITEMS } from "./meta";
import { MAP_ID, mapModuleSource } from "./module";
import type { MapIndex } from "./types";

const DATA = path.join(process.cwd(), "public/maps/data");
const present = existsSync(path.join(DATA, "index.json"));

describe("Benin, the signature map", () => {
  it("has its 12 departments, with their ISO 3166-2 codes and French names", () => {
    const regions = regionsOf(mapBj);
    expect(regions).toHaveLength(12);
    expect(regions.map((r) => r.id).sort()).toEqual(["BJ-AK", "BJ-AL", "BJ-AQ", "BJ-BO", "BJ-CO", "BJ-DO", "BJ-KO", "BJ-LI", "BJ-MO", "BJ-OU", "BJ-PL", "BJ-ZO"]);
    expect(regions.map((r) => r.name).sort((a, b) => a.localeCompare(b, "fr"))).toEqual([
      "Alibori",
      "Atacora",
      "Atlantique",
      "Borgou",
      "Collines",
      "Couffo",
      "Donga",
      "Littoral",
      "Mono",
      "Ouémé",
      "Plateau",
      "Zou",
    ]);
    expect(decodeMap(mapBj).regions.every((r) => r.geometry)).toBe(true);
  });

  it("has its cities, Cotonou the seat of government marked as capital", () => {
    const names = (mapBj.places ?? []).map((p) => p.name);
    for (const city of ["Cotonou", "Porto-Novo", "Abomey", "Ouidah", "Parakou"]) expect(names).toContain(city);
    const cotonou = mapBj.places!.find((p) => p.name === "Cotonou")!;
    expect(cotonou.capital).toBe(true);
    expect(cotonou.lat).toBeCloseTo(6.4, 0);
    expect(cotonou.lon).toBeCloseTo(2.4, 0);
  });

  it("comes from Natural Earth, with neighbours as context and nothing left out", () => {
    expect(mapBj.source).toBe("Natural Earth v5.1.2");
    expect(mapBj.kind).toBe("country");
    expect(mapBj.topology.objects.context?.geometries.length).toBeGreaterThan(0);
    expect(mapBj.omitted).toBeUndefined();
  });
});

describe("West Africa and the world", () => {
  it("draws the 16 countries of West Africa, the 12 ECOWAS members marked", () => {
    const regions = regionsOf(mapWestAfrica);
    expect(regions).toHaveLength(16);
    expect(regions.filter((r) => r.group === "cedeao").map((r) => r.id).sort()).toEqual(["BJ", "CI", "CV", "GH", "GM", "GN", "GW", "LR", "NG", "SL", "SN", "TG"]);
    expect(regions.find((r) => r.id === "ML")?.group).toBeUndefined();
  });

  it("draws every country of the world, Benin included", () => {
    const ids = regionsOf(mapWorld).map((r) => r.id);
    expect(ids.length).toBeGreaterThan(230);
    expect(ids).toContain("BJ");
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe.skipIf(!present)("generated maps", () => {
  const index = present ? (JSON.parse(readFileSync(path.join(DATA, "index.json"), "utf8")) as MapIndex) : null;

  it("matches the committed counts", () => {
    expect(index!.total).toBe(MAP_COUNT);
    expect(index!.maps.filter((m) => m.kind === "country")).toHaveLength(MAP_KIND_COUNTS.country);
    expect(index!.maps.filter((m) => m.kind === "continent").map((m) => m.id).sort()).toEqual(["africa", "antarctica", "asia", "europe", "north-america", "oceania", "south-america"]);
  });

  it("has unique, registry-safe ids that no component name can shadow", () => {
    const ids = index!.maps.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(MAP_ID);
    const components = new Set(MAP_ITEMS.map((i) => i.slug));
    for (const id of ids) expect(components.has(`map-${id}`)).toBe(false);
  });

  it("has unique region ids in every map, and a name for each", () => {
    for (const entry of index!.maps) {
      const data = JSON.parse(readFileSync(path.join(DATA, "maps", `${entry.id}.json`), "utf8"));
      const regions = regionsOf(data);
      expect(regions.length, entry.id).toBe(entry.regions);
      expect(new Set(regions.map((r) => r.id)).size, entry.id).toBe(regions.length);
      for (const r of regions) expect(r.name.length, `${entry.id} ${r.id}`).toBeGreaterThan(0);
    }
  });

  it("keeps France's overseas departments off the map of France, and says so", () => {
    const fr = index!.maps.find((m) => m.id === "fr")!;
    expect(fr.omitted).toEqual(expect.arrayContaining(["Guyane", "La Réunion"]));
    const us = index!.maps.find((m) => m.id === "us")!;
    expect(us.regions).toBe(51);
    expect(us.omitted).toEqual([]);
  });

  it("the committed demo modules are what the build writes", () => {
    for (const [id, file] of [
      ["bj", "bj"],
      ["west-africa", "west-africa"],
      ["world", "world"],
    ]) {
      const json = JSON.parse(readFileSync(path.join(DATA, "maps", `${id}.json`), "utf8"));
      const committed = readFileSync(path.join(process.cwd(), `registry/dahomey/ui/maps/data/${file}.ts`), "utf8");
      expect(committed).toBe(mapModuleSource(json));
    }
  });
});
