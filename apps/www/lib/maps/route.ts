import { itemUrl } from "@/lib/site/install";
import { mapItemName, mapModuleSource } from "./module";
import { findMap, readMapData, readMapIndex } from "./server";
import type { MapEntry } from "./types";

/** Strict item names: `map-<id>.json`, lowercase letters, digits and single hyphens. */
export const MAP_ITEM = /^map-([a-z0-9]+(?:-[a-z0-9]+)*)\.json$/;

const KIND: Record<string, string> = { world: "World map", continent: "Map of a continent", region: "Map of a region", country: "Map of a country" };

/** The registry item of a map: one data module, drawn by the map components. */
export function mapRegistryItem(entry: MapEntry, json: string) {
  const data = JSON.parse(json);
  if (data.id !== entry.id) throw new Error("map data does not match its index entry");
  const subdivisions = entry.kind === "country" ? `${entry.regions} first-level subdivisions` : `${entry.regions} countries`;
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: mapItemName(entry.id),
    type: "registry:ui",
    title: `${entry.en ?? entry.name} map`,
    description: `${KIND[entry.kind]}: ${entry.name}, ${subdivisions}, from Natural Earth (public domain). TopoJSON data for the Dahomey map components.`,
    registryDependencies: [itemUrl("map-core")],
    files: [
      {
        path: `registry/dahomey/ui/maps/data/${entry.id}.ts`,
        type: "registry:ui",
        target: `@components/dahomey/maps/data/${entry.id}.ts`,
        content: mapModuleSource(data),
      },
    ],
    meta: { id: entry.id, kind: entry.kind, regions: entry.regions, source: data.source, license: "Public domain (Natural Earth)", pro: false },
  };
}

/**
 * One registry item per map: `/r/map-<id>.json`. The data is read from the
 * generated files on disk, only for an id the index lists; the request (its
 * host included) never decides what is read or which URLs the item names.
 * The map components (map, map-core…) are static files in public/r, served first.
 */
export function mapItemResponse(name: string): Response {
  const match = MAP_ITEM.exec(name);
  if (!match) return Response.json({ error: "Not found" }, { status: 404 });
  if (!readMapIndex()) return Response.json({ error: "Map data unavailable" }, { status: 503 });
  const entry = findMap(match[1]);
  if (!entry) return Response.json({ error: "Not found" }, { status: 404 });
  const json = readMapData(entry);
  if (!json) return Response.json({ error: "Map data unavailable" }, { status: 503 });
  try {
    return Response.json(mapRegistryItem(entry, json), { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } });
  } catch {
    return Response.json({ error: "Map data unavailable" }, { status: 503 });
  }
}
