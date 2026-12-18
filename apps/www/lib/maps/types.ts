import type { MapKind } from "@/registry/dahomey/ui/maps/map-core";

/** One map of the generated index (public/maps/data/index.json). */
export type MapEntry = {
  id: string;
  name: string;
  /** English name of a country, from the platform's ICU data. */
  en: string | null;
  kind: MapKind;
  /** Continent id (africa, europe…), or null for the world. */
  continent: string | null;
  regions: number;
  places: number;
  /** Regions left out because they lie far from the main territory. */
  omitted: string[];
  bytes: number;
};

export type MapIndex = {
  v: number;
  source: string;
  total: number;
  countries: number;
  continents: number;
  maps: MapEntry[];
};

export type MapThumb = { w: number; h: number; d: string };

export const CONTINENT_LABELS: Record<string, string> = {
  africa: "Afrique",
  europe: "Europe",
  asia: "Asie",
  "north-america": "Amérique du Nord",
  "south-america": "Amérique du Sud",
  oceania: "Océanie",
  antarctica: "Antarctique",
};
