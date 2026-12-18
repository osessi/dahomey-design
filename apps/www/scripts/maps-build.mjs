#!/usr/bin/env node
/*
 * Builds the maps of the site (/cartes) from Natural Earth v5.1.2, which is in
 * the public domain (https://www.naturalearthdata.com/about/terms-of-use/).
 * No OpenStreetMap data is used.
 *
 *   ne_50m_admin_0_countries       the world map and the continents
 *   ne_10m_admin_1_states_provinces one map per country, with its first-level
 *                                   subdivisions; their union draws the
 *                                   countries of the West Africa map and the
 *                                   neighbours shown around each country
 *   ne_10m_populated_places         cities and capitals
 *
 * The GeoJSON files are downloaded once from the Natural Earth repository at
 * the v5.1.2 tag, checked by SHA-1 and cached in node_modules/.cache. Each map
 * is cleaned (overseas parts far from the main territory and slivers smaller
 * than a pixel are left out), turned into TopoJSON with topojson-server,
 * simplified with topojson-simplify (Visvalingam, spherical areas, threshold
 * relative to the map's size) and quantized. All three are ISC.
 *
 * Writes apps/www/public/maps/data (generated, not committed): index.json,
 * thumbs.json and maps/<id>.json; and the modules the site's demos import,
 * registry/dahomey/ui/maps/data/{bj,west-africa,world}.ts (small, committed).
 *
 * Usage: node scripts/maps-build.mjs [--force]
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { geoArea, geoBounds, geoCentroid, geoDistance, geoEqualEarth, geoPath } from "d3-geo";
import { fileWithSha1 } from "../../../scripts/shared/sources.mjs";

const require = createRequire(import.meta.url);
const { topology } = require("topojson-server");
const { presimplify, sphericalTriangleArea } = require("topojson-simplify");
const { merge, quantize } = require("topojson-client");

const www = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const root = path.resolve(www, "../..");
const OUT = path.join(www, "public/maps/data");
const MODULES = path.join(www, "registry/dahomey/ui/maps/data");
const { mapModuleSource, MAP_ID } = await import(pathToFileURL(path.join(www, "lib/maps/module.ts")).href);
const M49 = JSON.parse(readFileSync(path.join(root, "scripts/flags/m49.json"), "utf8"));

/** Bump when the output format or the cleaning changes, to rebuild cached output. */
const VERSION = 3;
const NE_TAG = "v5.1.2";
const NE_COMMIT = "f1890d9f152c896d250a77557a5751a93d494776";
export const SOURCE = `Natural Earth ${NE_TAG}`;
const FILES = {
  admin0: ["ne_50m_admin_0_countries.geojson", "fc0928be6e7fdab3cf2b8e222f0e499209132d6e"],
  admin1: ["ne_10m_admin_1_states_provinces.geojson", "bc03a86a6f4de2b342787a95472c0c18849d0a81"],
  places: ["ne_10m_populated_places.geojson", "53f9c41488eb48988d402bac527276a675a5d4dd"],
};
/** The maps the site's demos import as modules. */
const MODULE_IDS = ["bj", "west-africa", "world"];

/** Pixels across the larger side of a map at which detail is kept. */
const DETAIL = 1200;
const EARTH_KM = 6371;

/* ---------- Names and groups ---------- */

export const CONTINENTS = {
  africa: "Afrique",
  europe: "Europe",
  asia: "Asie",
  "north-america": "Amérique du Nord",
  "south-america": "Amérique du Sud",
  oceania: "Océanie",
  antarctica: "Antarctique",
};
const NE_CONTINENT = {
  Africa: "africa",
  Europe: "europe",
  Asia: "asia",
  "North America": "north-america",
  "South America": "south-america",
  Oceania: "oceania",
  Antarctica: "antarctica",
};
/** Transcontinental countries shown on a second continent, and the frame of each continent. */
const CONTINENT_EXTRA = { europe: ["TUR", "CYP", "GEO", "ARM", "AZE"], asia: ["RUS"] };
const CONTINENT_FOCUS = {
  europe: [-25, 34, 48, 71.5],
  asia: [25, -11, 150, 56],
  "north-america": [-170, 5, -50, 84],
  oceania: [110, -50, -172, 10],
};

/** UN M49 Western Africa, without Saint Helena; ECOWAS members since January 2025. */
const WEST_AFRICA = ["BEN", "BFA", "CPV", "CIV", "GMB", "GHA", "GIN", "GNB", "LBR", "MLI", "MRT", "NER", "NGA", "SEN", "SLE", "TGO"];
const ECOWAS = new Set(["BEN", "CPV", "CIV", "GMB", "GHA", "GIN", "GNB", "LBR", "NGA", "SEN", "SLE", "TGO"]);

const regionNames = new Intl.DisplayNames(["fr"], { type: "region" });
const enNames = new Intl.DisplayNames(["en"], { type: "region" });

function frName(iso2, fallback) {
  if (/^[A-Z]{2}$/.test(iso2 ?? "")) {
    try {
      const name = regionNames.of(iso2);
      if (name && name !== iso2) return name;
    } catch {
      /* not a region code */
    }
  }
  return fallback;
}

function enName(iso2, fallback) {
  if (/^[A-Z]{2}$/.test(iso2 ?? "")) {
    try {
      const name = enNames.of(iso2);
      if (name && name !== iso2) return name;
    } catch {
      /* not a region code */
    }
  }
  return fallback;
}

/* ---------- Geometry ---------- */

const round = (n, d = 4) => Math.round(n * 10 ** d) / 10 ** d;

/** The polygons of a geometry, each as coordinates. */
function polygonsOf(geometry) {
  if (!geometry) return [];
  if (geometry.type === "Polygon") return [geometry.coordinates];
  if (geometry.type === "MultiPolygon") return geometry.coordinates;
  if (geometry.type === "GeometryCollection") return geometry.geometries.flatMap(polygonsOf);
  return [];
}

const asGeometry = (polygons) => (polygons.length === 1 ? { type: "Polygon", coordinates: polygons[0] } : { type: "MultiPolygon", coordinates: polygons });
const polyArea = (p) => geoArea({ type: "Polygon", coordinates: p });
const polyCentroid = (p) => geoCentroid({ type: "Polygon", coordinates: p });

/**
 * Keeps the parts of a country near its main territory: within 2.5 radii of
 * its largest polygon (the radius of a disc of the same area, at least
 * 900 km) of that polygon's outline. Returns the kept geometry per region and the regions left out.
 */
function nearParts(regions, union) {
  const all = polygonsOf(union);
  if (!all.length) return { regions, omitted: [] };
  let main = all[0];
  let mainArea = -1;
  for (const p of all) {
    const a = polyArea(p);
    if (a > mainArea) [main, mainArea] = [p, a];
  }
  const reach = Math.max(2.5 * Math.sqrt(mainArea / Math.PI), 900 / EARTH_KM);
  // Parts within reach of the main territory, or of a part already kept (archipelagos), biggest
  // first; distances are measured to the outlines (sampled vertices), so long countries keep their ends.
  const sample = (p) => {
    const ring = p[0];
    const step = Math.max(1, Math.floor(ring.length / 400));
    return ring.filter((_, i) => i % step === 0);
  };
  const anchors = [...sample(main)];
  const keep = new Set([main]);
  const rest = all.filter((p) => p !== main).map((p) => ({ p, a: polyArea(p), c: polyCentroid(p) })).sort((x, y) => y.a - x.a);
  for (let changed = true; changed; ) {
    changed = false;
    for (const x of rest) {
      if (keep.has(x.p) || !anchors.some((v) => geoDistance(x.c, v) <= reach)) continue;
      keep.add(x.p);
      anchors.push(...sample(x.p));
      changed = true;
    }
  }
  const kept = [];
  const omitted = [];
  for (const r of regions) {
    const parts = polygonsOf(r.geometry).filter((p) => keep.has(p) || polygonsOf(union).every((u) => u !== p) && anchors.some((v) => geoDistance(polyCentroid(p), v) <= reach));
    if (parts.length) kept.push({ ...r, geometry: asGeometry(parts) });
    else omitted.push(r.name);
  }
  return { regions: kept, omitted, near: (point) => anchors.some((v) => geoDistance(point, v) <= reach) };
}

/** Drops polygons smaller than `min` steradians, except the largest of each feature. */
function dropSlivers(geometry, min) {
  const parts = polygonsOf(geometry);
  if (parts.length <= 1) return geometry;
  const areas = parts.map(polyArea);
  const biggest = areas.indexOf(Math.max(...areas));
  return asGeometry(parts.filter((_, i) => i === biggest || areas[i] >= min));
}

/** Unit-scale oblique Equal Earth bounds of a GeoJSON object: the map's size in "radians". */
function extentOf(object, rotate) {
  const projection = geoEqualEarth().rotate([rotate[0], rotate[1], 0]).scale(1).translate([0, 0]);
  const [[x0, y0], [x1, y1]] = geoPath(projection).bounds(object);
  return Math.max(x1 - x0, y1 - y0);
}

function focusPoints([w, s, e, n]) {
  const east = e < w ? e + 360 : e;
  const coordinates = [];
  for (let i = 0; i <= 16; i++) {
    const lon = w + ((east - w) * i) / 16;
    const lat = s + ((n - s) * i) / 16;
    coordinates.push([lon, s], [lon, n], [w, lat], [east, lat]);
  }
  return { type: "MultiPoint", coordinates };
}

/** [west, south, east, north] boxes, with the antimeridian handled by shifting. */
function boxesIntersect(a, b) {
  const lat = a[1] <= b[3] && b[1] <= a[3];
  if (!lat) return false;
  const spans = (box) => {
    const [w, , e] = box;
    return e >= w ? [[w, e]] : [[w, 180], [-180, e]];
  };
  return spans(a).some(([aw, ae]) => spans(b).some(([bw, be]) => aw <= be && bw <= ae));
}

function grow([w, s, e, n], ratio, min = 1.5) {
  const span = Math.max(e >= w ? e - w : e + 360 - w, n - s);
  const d = Math.max(min, (span * ratio) / 2);
  const W = w - d;
  const E = e + d;
  return [W < -180 ? W + 360 : W, Math.max(-90, s - d), E > 180 ? E - 360 : E, Math.min(90, n + d)];
}

/** Sutherland–Hodgman: a ring clipped to a [west, south, east, north] box (planar, in degrees). */
function clipRing(ring, [w, s, e, n]) {
  const edges = [
    (p) => p[0] >= w,
    (p) => p[0] <= e,
    (p) => p[1] >= s,
    (p) => p[1] <= n,
  ];
  const cross = [
    (a, b) => [w, a[1] + ((b[1] - a[1]) * (w - a[0])) / (b[0] - a[0])],
    (a, b) => [e, a[1] + ((b[1] - a[1]) * (e - a[0])) / (b[0] - a[0])],
    (a, b) => [a[0] + ((b[0] - a[0]) * (s - a[1])) / (b[1] - a[1]), s],
    (a, b) => [a[0] + ((b[0] - a[0]) * (n - a[1])) / (b[1] - a[1]), n],
  ];
  let out = ring.slice(0, -1);
  for (let k = 0; k < 4 && out.length; k++) {
    const input = out;
    out = [];
    for (let i = 0; i < input.length; i++) {
      const cur = input[i];
      const prev = input[(i + input.length - 1) % input.length];
      const inCur = edges[k](cur);
      const inPrev = edges[k](prev);
      if (inCur) {
        if (!inPrev) out.push(cross[k](prev, cur));
        out.push(cur);
      } else if (inPrev) out.push(cross[k](prev, cur));
    }
  }
  return out.length >= 3 ? [...out, out[0]] : null;
}

/** Context land clipped to the frame, so neighbours weigh only what can be seen. */
function clipToBox(geometry, box) {
  if (box[2] < box[0]) return geometry; // across the antimeridian: kept whole
  const polygons = [];
  for (const polygon of polygonsOf(geometry)) {
    const outer = clipRing(polygon[0], box);
    if (!outer) continue;
    polygons.push([outer, ...polygon.slice(1).map((r) => clipRing(r, box)).filter(Boolean)]);
  }
  return polygons.length ? asGeometry(polygons) : null;
}

const boundsBox = (geometry) => {
  const [[w, s], [e, n]] = geoBounds(geometry);
  return [w, s, e, n];
};

/**
 * Simplifies a presimplified topology: keeps the points weighing at least
 * `min`, and at least four points for a closed arc so no ring collapses.
 */
function simplifyArcs(topo, min) {
  topo.arcs = topo.arcs.map((arc) => {
    const keep = arc.map((p, i) => i === 0 || i === arc.length - 1 || p[2] >= min);
    const closed = arc.length > 3 && arc[0][0] === arc[arc.length - 1][0] && arc[0][1] === arc[arc.length - 1][1];
    if (closed && keep.filter(Boolean).length < 4) {
      const inner = arc
        .map((p, i) => [p[2], i])
        .slice(1, -1)
        .sort((a, b) => b[0] - a[0])
        .slice(0, 2);
      for (const [, i] of inner) keep[i] = true;
    }
    return arc.filter((_, i) => keep[i]).map((p) => [p[0], p[1]]);
  });
  return topo;
}

/** One map: regions and context as simplified, quantized TopoJSON. */
function makeMap({ id, name, kind, regions, context = [], frame, places = [], focus, rotate, omitted = [], groups }) {
  if (!MAP_ID.test(id)) throw new Error(`bad map id ${id}`);
  const fc = (features) => ({ type: "FeatureCollection", features });
  const regionFeatures = regions.map((r) => ({
    type: "Feature",
    id: r.id,
    properties: r.group ? { name: r.name, group: r.group } : { name: r.name },
    geometry: r.geometry,
  }));
  const centre = rotate ?? (() => {
    const [lon, lat] = geoCentroid(fc(regionFeatures));
    return [round(-lon, 1), round(-lat, 1)];
  })();
  const size = extentOf(focus ? focusPoints(focus) : fc(regionFeatures), centre);
  const pixel = size / DETAIL;
  for (const f of regionFeatures) f.geometry = dropSlivers(f.geometry, pixel * pixel * 2);
  const contextFeatures = context
    .map((g) => (frame ? clipToBox(g, frame) : g))
    .filter(Boolean)
    .map((g) => ({ type: "Feature", properties: {}, geometry: dropSlivers(g, pixel * pixel * 6) }))
    .filter((f) => polygonsOf(f.geometry).length);

  const objects = { regions: fc(regionFeatures) };
  if (contextFeatures.length) objects.context = fc(contextFeatures);
  let topo = topology(objects);
  topo = presimplify(topo, sphericalTriangleArea);
  topo = simplifyArcs(topo, pixel * pixel);
  topo = quantize(topo, 4e4);
  for (const g of topo.objects.regions.geometries) if (g.id == null) throw new Error(`${id}: region without id`);
  if (topo.objects.context) for (const g of topo.objects.context.geometries) delete g.properties;
  topo.bbox = topo.bbox?.map((n) => round(n, 4));
  topo.transform.scale = topo.transform.scale.map((n) => Number(n.toPrecision(10)));
  topo.transform.translate = topo.transform.translate.map((n) => round(n, 6));

  const data = { id, name, kind, rotate: centre, source: SOURCE, topology: topo };
  if (focus) data.focus = focus;
  if (omitted.length) data.omitted = omitted;
  if (groups) data.groups = groups;
  if (places.length) data.places = places;
  // Key order for readable modules: metadata first, then places, then the topology.
  const { topology: t, places: p, ...meta } = data;
  return { ...meta, ...(p ? { places: p } : {}), topology: t };
}

/** A path of the map's outline in a box `width` wide, for the catalogue's thumbnails. */
function thumbOf(data, width = 120) {
  const topo = data.topology;
  const outline = merge(topo, topo.objects.regions.geometries);
  const projection = geoEqualEarth().rotate([data.rotate[0], data.kind === "world" ? 0 : data.rotate[1], 0]);
  const target = outline;
  projection.scale(1).translate([0, 0]);
  const [[x0, y0], [x1, y1]] = geoPath(projection).bounds(target);
  const ratio = Math.min(1.25, Math.max(0.45, (y1 - y0) / (x1 - x0)));
  const height = Math.round(width * ratio);
  projection.fitExtent(
    [
      [3, 3],
      [width - 3, height - 3],
    ],
    target,
  );
  // Points closer than a pixel to the previous one are dropped: thumbnails stay light.
  const decimate = (sink, tolerance = 1.6) => {
    let lx = 0;
    let ly = 0;
    let first = true;
    let count = 0;
    let buffer = [];
    return {
      point(x, y) {
        if (first || Math.hypot(x - lx, y - ly) >= tolerance) {
          buffer.push([x, y]);
          lx = x;
          ly = y;
          first = false;
          count++;
        }
      },
      lineStart() {
        first = true;
        count = 0;
        buffer = [];
      },
      lineEnd() {
        if (count >= 3) {
          sink.lineStart();
          for (const [x, y] of buffer) sink.point(x, y);
          sink.lineEnd();
        }
      },
      polygonStart: () => sink.polygonStart(),
      polygonEnd: () => sink.polygonEnd(),
      sphere: () => sink.sphere?.(),
    };
  };
  const light = { stream: (sink) => projection.stream(decimate(sink)) };
  const d = geoPath(light).digits(0)(outline) ?? "";
  return { w: width, h: height, d };
}

/* ---------- Places ---------- */

function placeOf(f) {
  const p = f.properties;
  const place = { name: p.NAME_FR || p.NAME, lon: round(f.geometry.coordinates[0], 3), lat: round(f.geometry.coordinates[1], 3) };
  if (p.POP_MAX > 0) place.pop = p.POP_MAX;
  if (p.FEATURECLA === "Admin-0 capital") place.capital = true;
  return place;
}

const placeOrder = (a, b) =>
  Number(String(b.properties.FEATURECLA).startsWith("Admin-0 capital")) - Number(String(a.properties.FEATURECLA).startsWith("Admin-0 capital")) ||
  a.properties.SCALERANK - b.properties.SCALERANK ||
  b.properties.POP_MAX - a.properties.POP_MAX;

function pickPlaces(features, limit) {
  const seen = new Set();
  const out = [];
  for (const f of [...features].sort(placeOrder)) {
    const place = placeOf(f);
    if (seen.has(place.name)) continue;
    seen.add(place.name);
    out.push(place);
    if (out.length >= limit) break;
  }
  return out;
}

/* ---------- Build ---------- */

async function source([file, sha]) {
  const urls = [`https://raw.githubusercontent.com/nvkelso/natural-earth-vector/${NE_COMMIT}/geojson/${file}`];
  const data = await fileWithSha1(urls, sha, `natural-earth-${NE_TAG}-${file}`);
  if (!data) throw new Error(`${file}: download failed or SHA-1 mismatch`);
  return JSON.parse(data.toString("utf8"));
}

async function build() {
  const [admin0, admin1, places] = await Promise.all([source(FILES.admin0), source(FILES.admin1), source(FILES.places)]);
  const maps = [];

  // Countries of the 50m set, by ADM0_A3.
  const countries = admin0.features
    .filter((f) => f.geometry)
    .map((f) => {
      const p = f.properties;
      const iso2 = p.ISO_A2_EH && p.ISO_A2_EH !== "-99" ? p.ISO_A2_EH : null;
      const m49 = iso2 ? M49[iso2.toLowerCase()] : null;
      let continent = NE_CONTINENT[p.CONTINENT] ?? null;
      if (!continent && m49) continent = m49.continent === "americas" ? (m49.region?.[0] === "South America" ? "south-america" : "north-america") : m49.continent;
      return { a3: p.ADM0_A3, iso2, main: p.ISO_A3_EH === p.ADM0_A3, nameFr: p.NAME_FR || p.NAME, continent, geometry: f.geometry };
    })
    // An ISO code shared by several units (Australia and its external territories) goes to the
    // country itself; the others are named by their Natural Earth code.
    .map((c, _, all) => {
      const shared = c.iso2 && all.filter((o) => o.iso2 === c.iso2).length > 1;
      const own = c.iso2 && (!shared || c.main);
      return { ...c, id: own ? c.iso2 : c.a3, name: own ? frName(c.iso2, c.nameFr) : c.nameFr };
    });

  // Admin-1 by country, and each country's union (for neighbours and West Africa).
  const byCountry = new Map();
  for (const f of admin1.features) {
    if (!f.geometry) continue;
    const a3 = f.properties.adm0_a3;
    if (!byCountry.has(a3)) byCountry.set(a3, []);
    byCountry.get(a3).push(f);
  }
  const shapes = new Map();
  for (const [a3, features] of byCountry) {
    const topo = topology({ c: { type: "FeatureCollection", features } });
    const geometry = merge(topo, topo.objects.c.geometries);
    shapes.set(a3, { geometry, box: boundsBox(geometry) });
  }
  const placesBy = new Map();
  for (const f of places.features) {
    const a3 = f.properties.ADM0_A3;
    if (!placesBy.has(a3)) placesBy.set(a3, []);
    placesBy.get(a3).push(f);
  }
  const capitals = places.features.filter((f) => String(f.properties.FEATURECLA).startsWith("Admin-0 capital"));

  // World.
  maps.push(
    makeMap({
      id: "world",
      name: "Monde",
      kind: "world",
      rotate: [0, 0],
      regions: countries.map((c) => ({ id: c.id, name: c.name, geometry: c.geometry })),
      places: pickPlaces(capitals.filter((f) => f.properties.FEATURECLA === "Admin-0 capital"), 400),
    }),
  );

  // Continents.
  for (const [cid, label] of Object.entries(CONTINENTS)) {
    const members = countries.filter((c) => c.continent === cid || CONTINENT_EXTRA[cid]?.includes(c.a3));
    const focus = CONTINENT_FOCUS[cid];
    const box = focus ?? boundsBox({ type: "GeometryCollection", geometries: members.map((m) => m.geometry) });
    const frame = grow(box, 0.25, 3);
    const context = countries.filter((c) => !members.includes(c) && boxesIntersect(boundsBox(c.geometry), frame)).map((c) => c.geometry);
    const memberA3 = new Set(members.map((m) => m.a3));
    let rotate;
    if (cid === "antarctica") rotate = [0, 90];
    if (cid === "oceania") rotate = [-150, 22];
    if (cid === "north-america") rotate = [100, -45];
    maps.push(
      makeMap({
        id: cid,
        name: label,
        kind: "continent",
        focus,
        rotate,
        regions: members.map((c) => ({ id: c.id, name: c.name, geometry: c.geometry })),
        context,
        frame,
        places: pickPlaces(capitals.filter((f) => memberA3.has(f.properties.ADM0_A3) && f.properties.FEATURECLA === "Admin-0 capital"), 80),
      }),
    );
  }

  // West Africa: countries as the union of their admin-1 (10m), ECOWAS marked.
  {
    const members = WEST_AFRICA.filter((a3) => shapes.has(a3));
    const box = boundsBox({ type: "GeometryCollection", geometries: members.map((a3) => shapes.get(a3).geometry) });
    const frame = grow(box, 0.3, 2);
    const context = [...shapes].filter(([a3, s]) => !members.includes(a3) && boxesIntersect(s.box, frame)).map(([, s]) => s.geometry);
    const cities = members.flatMap((a3) => (placesBy.get(a3) ?? []).filter((f) => String(f.properties.FEATURECLA).startsWith("Admin-0 capital") || f.properties.POP_MAX >= 1_000_000));
    maps.push(
      makeMap({
        id: "west-africa",
        name: "Afrique de l'Ouest",
        kind: "region",
        regions: members.map((a3) => {
          const iso2 = byCountry.get(a3)[0].properties.iso_a2;
          return { id: iso2, name: frName(iso2, a3), group: ECOWAS.has(a3) ? "cedeao" : undefined, geometry: shapes.get(a3).geometry };
        }),
        context,
        frame,
        groups: { cedeao: "CEDEAO" },
        places: pickPlaces(cities, 60),
      }),
    );
  }

  // One map per country, with its first-level subdivisions.
  const index = [];
  const usedIds = new Set(maps.map((m) => m.id));
  const nameOf = new Map(countries.map((c) => [c.a3, c]));
  for (const [a3, features] of [...byCountry].sort(([a], [b]) => a.localeCompare(b))) {
    // Antarctica has its own map, with the continents.
    if (a3 === "ATA") continue;
    const p0 = features[0].properties;
    const iso2 = /^[A-Z]{2}$/.test(p0.iso_a2 ?? "") ? p0.iso_a2 : null;
    let id = (iso2 ?? a3).toLowerCase();
    if (usedIds.has(id)) id = a3.toLowerCase();
    if (usedIds.has(id)) continue;
    usedIds.add(id);
    const name = frName(iso2, nameOf.get(a3)?.name ?? p0.admin);
    const ids = new Set();
    const regions = features.map((f) => {
      const p = f.properties;
      const code = String(p.adm1_code ?? "").replace(/[^A-Za-z0-9-]/g, "") || `${a3}-${ids.size + 1}`;
      let rid = /^[A-Z]{2}-[A-Z0-9]{1,3}$/.test(p.iso_3166_2 ?? "") ? p.iso_3166_2 : code;
      if (ids.has(rid)) rid = code;
      if (ids.has(rid)) rid = `${code}-${ids.size}`;
      ids.add(rid);
      return { id: rid, name: p.name_fr || p.name || p.name_local || rid, geometry: f.geometry };
    });
    const near = nearParts(regions, shapes.get(a3).geometry);
    if (!near.regions.length) continue;
    const box = boundsBox({ type: "GeometryCollection", geometries: near.regions.map((r) => r.geometry) });
    const frame = grow(box, 0.6, 1);
    const context = [...shapes].filter(([other, s]) => other !== a3 && boxesIntersect(s.box, frame)).map(([, s]) => s.geometry);
    const local = (placesBy.get(a3) ?? []).filter((f) => !near.near || near.near(f.geometry.coordinates));
    const continent = nameOf.get(a3)?.continent ?? (iso2 && M49[iso2.toLowerCase()] ? (M49[iso2.toLowerCase()].continent === "americas" ? (M49[iso2.toLowerCase()].region?.[0] === "South America" ? "south-america" : "north-america") : M49[iso2.toLowerCase()].continent) : null);
    const data = makeMap({ id, name, kind: "country", regions: near.regions, context, frame, omitted: near.omitted, places: pickPlaces(local, 12) });
    maps.push({ ...data, _meta: { continent, en: enName(iso2, p0.admin), a3, iso2 } });
  }

  // Write.
  const tmp = `${OUT}.tmp`;
  await rm(tmp, { recursive: true, force: true });
  await mkdir(path.join(tmp, "maps"), { recursive: true });
  const thumbs = {};
  let bytes = 0;
  for (const map of maps) {
    const { _meta, ...data } = map;
    const json = JSON.stringify(data);
    bytes += json.length;
    await writeFile(path.join(tmp, "maps", `${data.id}.json`), json);
    thumbs[data.id] = thumbOf(data, data.kind === "world" ? 720 : data.kind === "country" ? 180 : 360);
    index.push({
      id: data.id,
      name: data.name,
      en: _meta?.en ?? null,
      kind: data.kind,
      continent: _meta?.continent ?? (data.kind === "continent" ? data.id : data.id === "west-africa" ? "africa" : null),
      regions: data.topology.objects.regions.geometries.length,
      places: data.places?.length ?? 0,
      omitted: data.omitted ?? [],
      bytes: json.length,
    });
  }
  const summary = {
    v: VERSION,
    source: SOURCE,
    total: index.length,
    countries: index.filter((m) => m.kind === "country").length,
    continents: Object.keys(CONTINENTS).length,
    maps: index,
  };
  await writeFile(path.join(tmp, "index.json"), JSON.stringify(summary));
  await writeFile(path.join(tmp, "thumbs.json"), JSON.stringify(thumbs));
  await rm(OUT, { recursive: true, force: true });
  await rename(tmp, OUT);

  await mkdir(MODULES, { recursive: true });
  for (const id of MODULE_IDS) {
    const data = maps.find((m) => m.id === id);
    const { _meta, ...clean } = data;
    void _meta;
    await writeFile(path.join(MODULES, `${id}.ts`), mapModuleSource(clean));
  }
  await writeFile(
    path.join(www, "lib/maps/count.ts"),
    [
      "// Generated by scripts/maps-build.mjs from Natural Earth. Do not edit.",
      `export const MAP_COUNT = ${index.length};`,
      `export const MAP_KIND_COUNTS = { world: ${index.filter((m) => m.kind === "world").length}, continent: ${index.filter((m) => m.kind === "continent").length}, country: ${summary.countries}, region: ${index.filter((m) => m.kind === "region").length} } as const;`,
      "",
    ].join("\n"),
  );
  console.log(`maps: ${index.length} maps (${summary.countries} countries), ${(bytes / 1e6).toFixed(1)} MB of data`);
}

const stamp = path.join(OUT, "index.json");
const force = process.argv.includes("--force");
const fresh = existsSync(stamp) && !force && (() => {
  try {
    return JSON.parse(readFileSync(stamp, "utf8")).v === VERSION && statSync(stamp).size > 0;
  } catch {
    return false;
  }
})();
if (fresh) console.log("maps: up to date");
else await build();
