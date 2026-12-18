/*
 * The shared model of the map family: the data format of a map, the three
 * projections, fitting a map into a frame, decoding its TopoJSON, the colour
 * steps of a choropleth and a few geometry helpers. Pure functions, no React,
 * no DOM: usable on the server, in tests and in build scripts.
 *
 * A map is TopoJSON in longitude and latitude (WGS 84), with one object of
 * regions (countries or first-level subdivisions) and, for some maps, an
 * object of neighbouring land drawn as context. It is projected in the
 * browser, so the same data gives an Equal Earth map, a Mercator map or a
 * globe. The maps of Dahomey Design are built from Natural Earth, which is in
 * the public domain (naturalearthdata.com).
 */
import {
  geoArea,
  geoCentroid,
  geoContains,
  geoDistance,
  geoEqualEarth,
  geoInterpolate,
  geoMercator,
  geoOrthographic,
  geoPath,
  type GeoPermissibleObjects,
  type GeoProjection,
} from "d3-geo";
import type { Feature, FeatureCollection, Geometry, MultiLineString, MultiPoint } from "geojson";
import { feature, mesh } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";

export const MAP_PROJECTIONS = ["equal-earth", "mercator", "orthographic"] as const;
export type MapProjection = (typeof MAP_PROJECTIONS)[number];

export const MAP_PROJECTION_LABELS: Record<MapProjection, string> = {
  "equal-earth": "Equal Earth",
  mercator: "Mercator",
  orthographic: "Globe",
};

export type MapKind = "world" | "continent" | "region" | "country";

/** What a region carries in the TopoJSON: its name, and for some maps a group. */
export type MapRegionProps = { name: string; group?: string };

export type MapTopology = Topology<{
  regions: GeometryCollection<MapRegionProps>;
  context?: GeometryCollection;
}>;

/** A populated place of Natural Earth. `capital` marks a national capital. */
export type MapPlace = { name: string; lon: number; lat: number; pop?: number; capital?: boolean };

export type MapData = {
  /** Registry id of the map: `bj`, `west-africa`, `world`. */
  id: string;
  name: string;
  kind: MapKind;
  /** Rotation that centres the map: [-longitude, -latitude] of its centre. */
  rotate: [number, number];
  /** [west, south, east, north] in degrees: the part to frame when it is not the whole. */
  focus?: [number, number, number, number];
  /** Regions left out because they lie far from the main territory (overseas). */
  omitted?: string[];
  /** Name of a region group, when regions carry one (e.g. « CEDEAO »). */
  groups?: Record<string, string>;
  places?: MapPlace[];
  source: string;
  topology: MapTopology;
};

export type RegionFeature = Feature<Geometry, MapRegionProps> & { id: string };

export type DecodedMap = {
  regions: RegionFeature[];
  /** Neighbouring land, one feature, or null. */
  context: Feature<Geometry> | null;
  /** Shared borders between regions. */
  borders: MultiLineString;
  /** All regions as one collection, to fit the projection. */
  collection: FeatureCollection<Geometry, MapRegionProps>;
};

const cache = new WeakMap<MapData, DecodedMap>();

/** The map's regions, context and borders as GeoJSON (decoded once per data object). */
export function decodeMap(data: MapData): DecodedMap {
  const hit = cache.get(data);
  if (hit) return hit;
  const topo = data.topology;
  const fc = feature(topo, topo.objects.regions) as FeatureCollection<Geometry, MapRegionProps>;
  const regions = fc.features.filter((f) => f.geometry && f.id != null).map((f) => ({ ...f, id: String(f.id) })) as RegionFeature[];
  let context: Feature<Geometry> | null = null;
  if (topo.objects.context && topo.objects.context.geometries.length) {
    const ctx = feature(topo, topo.objects.context) as FeatureCollection<Geometry>;
    context = {
      type: "Feature",
      properties: {},
      geometry: { type: "GeometryCollection", geometries: ctx.features.map((f) => f.geometry).filter(Boolean) },
    };
  }
  const borders = mesh(topo, topo.objects.regions, (a, b) => a !== b);
  const decoded = { regions, context, borders, collection: { type: "FeatureCollection" as const, features: regions } };
  cache.set(data, decoded);
  return decoded;
}

/** The regions of a map, without decoding their shapes: id, name and group. */
export function regionsOf(data: MapData): { id: string; name: string; group?: string }[] {
  return data.topology.objects.regions.geometries.map((g) => {
    const p = (g.properties ?? {}) as Partial<MapRegionProps>;
    return { id: String(g.id), name: p.name ?? String(g.id), ...(p.group ? { group: p.group } : {}) };
  });
}

/** A projection centred on the map: oblique Equal Earth, Mercator (north up) or a globe. */
export function createProjection(kind: MapProjection, rotate: [number, number]): GeoProjection {
  const [lambda, phi] = rotate;
  if (kind === "mercator") return geoMercator().rotate([lambda, 0]);
  if (kind === "orthographic") return geoOrthographic().rotate([lambda, phi, 0]).clipAngle(90);
  return geoEqualEarth().rotate([lambda, phi, 0]);
}

/** Points along the edges of a [west, south, east, north] box, to fit a projection to it. */
export function focusShape([w, s, e, n]: [number, number, number, number]): MultiPoint {
  const east = e < w ? e + 360 : e;
  const coordinates: [number, number][] = [];
  for (let i = 0; i <= 16; i++) {
    const lon = w + ((east - w) * i) / 16;
    coordinates.push([lon, s], [lon, n]);
    const lat = s + ((n - s) * i) / 16;
    coordinates.push([w, lat], [east, lat]);
  }
  return { type: "MultiPoint", coordinates };
}

/** Mercator cannot show the poles: world maps are framed between these latitudes. */
const MERCATOR_WORLD: [number, number, number, number] = [-180, -58, 180, 84];

/** What a projection is fitted to: the focus box, the regions, or the whole sphere for a world globe. */
export function fitTarget(data: MapData, kind: MapProjection): GeoPermissibleObjects {
  if (kind === "orthographic" && (data.kind === "world" || data.kind === "continent")) return { type: "Sphere" };
  if (kind === "mercator" && data.kind === "world") return focusShape(MERCATOR_WORLD);
  if (data.focus) return focusShape(data.focus);
  return decodeMap(data).collection;
}

/** Height / width of the map as drawn with this projection, kept between `min` and `max`. */
export function naturalAspect(data: MapData, kind: MapProjection, min = 0.42, max = 1.6): number {
  if (kind === "orthographic" && (data.kind === "world" || data.kind === "continent")) return 1;
  const projection = createProjection(kind, data.rotate).scale(1).translate([0, 0]);
  const [[x0, y0], [x1, y1]] = geoPath(projection).bounds(fitTarget(data, kind));
  const ratio = (y1 - y0) / Math.max(1e-9, x1 - x0);
  return Math.min(max, Math.max(min, Number.isFinite(ratio) ? ratio : 1));
}

/** A projection fitted into a width × height frame, with `padding` pixels around. */
export function fittedProjection(data: MapData, kind: MapProjection, width: number, height: number, padding = 12): GeoProjection {
  const projection = createProjection(kind, data.rotate);
  projection.fitExtent(
    [
      [padding, padding],
      [width - padding, height - padding],
    ],
    fitTarget(data, kind),
  );
  return projection;
}

/** The region's label anchor: the centroid of its largest polygon, so archipelagos keep their label on land. */
export function labelPoint(region: Feature<Geometry>): [number, number] {
  const g = region.geometry;
  if (g.type === "MultiPolygon") {
    let best = g.coordinates[0];
    let area = -1;
    for (const polygon of g.coordinates) {
      const a = geoArea({ type: "Polygon", coordinates: polygon });
      if (a > area) {
        area = a;
        best = polygon;
      }
    }
    const c = geoCentroid({ type: "Polygon", coordinates: best });
    return geoContains({ type: "Polygon", coordinates: best }, c) ? c : (best[0][0] as [number, number]);
  }
  return geoCentroid(region);
}

/** Is a point on the visible side of a globe rotated by `rotate`? */
export function isVisibleOnGlobe([lon, lat]: [number, number], rotate: [number, number] | [number, number, number]): boolean {
  return geoDistance([lon, lat], [-rotate[0], -rotate[1]]) < Math.PI / 2 - 1e-6;
}

/** `n` points along the great circle from `a` to `b`, endpoints included. */
export function greatCircle(a: [number, number], b: [number, number], n = 32): [number, number][] {
  const at = geoInterpolate(a, b);
  return Array.from({ length: n + 1 }, (_, i) => at(i / n) as [number, number]);
}

/* ---------- Colours ---------- */

/*
 * Theme colours with fallbacks: set --map-land, --map-context, --map-border,
 * --map-sphere or --map-accent on any parent to restyle the maps inside.
 */
export const MAP_LAND = "var(--map-land, color-mix(in oklab, var(--foreground) 17%, var(--background)))";
export const MAP_CONTEXT = "var(--map-context, color-mix(in oklab, var(--foreground) 7%, var(--background)))";
export const MAP_BORDER = "var(--map-border, var(--background))";
export const MAP_SPHERE = "var(--map-sphere, color-mix(in oklab, var(--foreground) 3%, var(--background)))";
export const MAP_ACCENT = "var(--map-accent, var(--primary))";

/* ---------- Choropleth classes ---------- */

export type ClassMethod = "quantile" | "equal";

/** Upper bounds of `count` classes for the values, by quantiles or equal intervals. */
export function classBreaks(values: number[], count = 5, method: ClassMethod = "quantile"): number[] {
  const v = values.filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return [];
  const n = Math.max(1, Math.min(count, 9));
  const min = v[0];
  const max = v[v.length - 1];
  if (min === max) return [max];
  const breaks: number[] = [];
  for (let i = 1; i <= n; i++) {
    if (method === "equal") breaks.push(min + ((max - min) * i) / n);
    else {
      const q = (v.length - 1) * (i / n);
      const lo = Math.floor(q);
      const hi = Math.ceil(q);
      breaks.push(v[lo] + (v[hi] - v[lo]) * (q - lo));
    }
  }
  breaks[breaks.length - 1] = max;
  return [...new Set(breaks)];
}

/** Index of the class a value falls in (0-based), or -1 without a value. */
export function classOf(value: number | null | undefined, breaks: number[]): number {
  if (value == null || !Number.isFinite(value) || !breaks.length) return -1;
  const i = breaks.findIndex((b) => value <= b);
  return i < 0 ? breaks.length - 1 : i;
}

/**
 * Flat fill of class `i` out of `n`: the theme's primary mixed into the surface,
 * from light to full. No gradient: each class is one solid colour.
 */
export function classFill(i: number, n: number, color = MAP_ACCENT, base = MAP_LAND): string {
  if (i < 0) return base;
  const share = n <= 1 ? 85 : Math.round(22 + (i * (92 - 22)) / (n - 1));
  return `color-mix(in oklab, ${color} ${share}%, ${base})`;
}

const numberFormat = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });

/** A number as written in French: « 1 234,5 ». */
export const formatNumber = (n: number) => numberFormat.format(n);

/** Square-root radius scale for bubbles: the area grows with the value. */
export function radiusScale(max: number, maxRadius: number, minRadius = 2): (value: number) => number {
  return (value) => (max > 0 && value > 0 ? Math.max(minRadius, Math.sqrt(value / max) * maxRadius) : 0);
}

/** Greedy screen-space clustering: points closer than `radius` pixels join the first one met (biggest first). */
export function clusterPoints<T>(points: { x: number; y: number; item: T; weight?: number }[], radius: number): { x: number; y: number; items: T[] }[] {
  const order = [...points].sort((a, b) => (b.weight ?? 0) - (a.weight ?? 0));
  const clusters: { x: number; y: number; items: T[]; sx: number; sy: number }[] = [];
  const r2 = radius * radius;
  for (const p of order) {
    const hit = clusters.find((c) => (c.x - p.x) ** 2 + (c.y - p.y) ** 2 < r2);
    if (hit) {
      hit.items.push(p.item);
      hit.sx += p.x;
      hit.sy += p.y;
    } else clusters.push({ x: p.x, y: p.y, items: [p.item], sx: p.x, sy: p.y });
  }
  return clusters.map((c) => ({ x: c.items.length > 1 ? c.sx / c.items.length : c.x, y: c.items.length > 1 ? c.sy / c.items.length : c.y, items: c.items }));
}
