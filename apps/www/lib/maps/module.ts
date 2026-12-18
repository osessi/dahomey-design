/*
 * The source of a map's registry item: a TypeScript module with its data,
 * installed into components/dahomey/maps/data/<id>.ts. Used by the map build
 * script (for the maps the site's demos import) and by the per-map registry
 * route, so both write exactly the same file. No imports and no path aliases:
 * Node reads this file directly.
 */

/** The fields of a map the module needs; the rest is copied as is. */
type ModuleMap = { id: string; name: string; kind: string; source: string; topology: { objects: { regions: { geometries: unknown[] } } } };

/** Registry-safe map ids: lowercase letters, digits and single hyphens. */
export const MAP_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** "west-africa" → "mapWestAfrica". */
export const mapExportName = (id: string) => `map${id.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase())}`;

/** "bj" → "map-bj". */
export const mapItemName = (id: string) => `map-${id}`;

/** Text safe inside a block comment. */
const safe = (text: string) => text.replace(/\*\//g, "* /").replace(/[\r\n]+/g, " ");

const KIND_LABELS: Record<string, string> = { world: "world map", continent: "continent", region: "region", country: "country" };

export function mapModuleSource(data: ModuleMap): string {
  if (!MAP_ID.test(data.id)) throw new Error(`bad map id ${data.id}`);
  const name = mapExportName(data.id);
  const regions = data.topology.objects.regions.geometries.length;
  return [
    `import type { MapData } from "@/components/dahomey/maps/map-core";`,
    "",
    "/*",
    ` * ${safe(data.name)}: ${KIND_LABELS[data.kind] ?? data.kind}, ${regions} regions.`,
    ` * Data: ${safe(data.source)}, public domain (naturalearthdata.com).`,
    " * Simplified and encoded as TopoJSON by Dahomey Design. Draw it with <Map data={…} />.",
    " */",
    `export const ${name}: MapData = ${JSON.stringify(data)};`,
    "",
    `export default ${name};`,
    "",
  ].join("\n");
}
