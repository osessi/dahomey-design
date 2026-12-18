/*
 * Silhouettes of the « Studio de formes ».
 *
 * The contour builder and the first twelve silhouettes (daisy to seed) come from
 * Cojeev's shape studio (https://cojeev.com/ui/docs/shape, https://github.com/luv-jeri/cojeev-ui),
 * MIT License, Copyright (c) 2026 Sanjay Kumar. See THIRD_PARTY.md.
 * The geometric, Dahomey and Fa silhouettes are Dahomey Design's own.
 *
 * Every silhouette is one closed path of the same 96 cubic segments, fitted to a
 * 100 × 100 box, so any two of them can be interpolated point by point (morph, breathe).
 */

export type Point = readonly [number, number];

/** Number of points (and cubic segments) of every contour. */
export const CONTOUR_POINTS = 96;
const TAU = Math.PI * 2;

/** Samples `sample` at 96 angles and fits the points to the 100 box (largest half-extent `extent`, centred). */
export function samplePoints(sample: (angle: number) => Point, extent = 44): Point[] {
  const raw = Array.from({ length: CONTOUR_POINTS }, (_, i) => sample((i / CONTOUR_POINTS) * TAU));
  const xs = raw.map((p) => p[0]);
  const ys = raw.map((p) => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const half = Math.max(Math.max(...xs) - cx, Math.max(...ys) - cy) || 1;
  const k = extent / half;
  return raw.map(([x, y]) => [50 + (x - cx) * k, 50 + (y - cy) * k] as const);
}

/** A closed Catmull-Rom spline through the points, as cubic Béziers (Cojeev's contour builder). */
export function contourPath(points: readonly Point[]): string {
  const n = points.length;
  const f = (v: number) => Number(v.toFixed(3));
  let d = `M${f(points[0][0])} ${f(points[0][1])}`;
  for (let i = 0; i < n; i++) {
    const before = points[(i + n - 1) % n];
    const a = points[i];
    const b = points[(i + 1) % n];
    const after = points[(i + 2) % n];
    d += `C${f(a[0] + (b[0] - before[0]) / 6)} ${f(a[1] + (b[1] - before[1]) / 6)} ${f(b[0] - (after[0] - a[0]) / 6)} ${f(b[1] - (after[1] - a[1]) / 6)} ${f(b[0])} ${f(b[1])}`;
  }
  return `${d}Z`;
}

/** A silhouette drawn from its radius at each angle (0 = right, clockwise in SVG), optionally stretched. */
const radial =
  (radius: (t: number) => number, sx = 1, sy = 1) =>
  (t: number): Point => [radius(t) * Math.cos(t) * sx, radius(t) * Math.sin(t) * sy];

/** Distance from `t` to the nearest multiple of `step` shifted by `offset`, in radians. */
const fromNearest = (t: number, step: number, offset = 0) => {
  const u = (((t - offset) % step) + step) % step;
  return Math.min(u, step - u);
};

/** A regular polygon with a vertex at `offset`, its corners rounded by blending with its inscribed circle (`soft` 0 to 1). */
const polygon = (sides: number, soft: number, offset = -Math.PI / 2) => (t: number) => {
  const apothem = Math.cos(Math.PI / sides);
  // Distance to the edge: the apothem over the cosine of the angle from the nearest edge midpoint.
  const edge = apothem / Math.cos(Math.PI / sides - fromNearest(t, TAU / sides, offset));
  return 40 * ((1 - soft) * edge + soft * apothem);
};

/** A superellipse: n = 2 is an ellipse, 4 a squircle, below 2 a diamond with soft corners. */
const superellipse = (n: number) => (t: number) => 40 / Math.pow(Math.pow(Math.abs(Math.cos(t)), n) + Math.pow(Math.abs(Math.sin(t)), n), 1 / n);

export type ShapeFamily = "organique" | "geometrique" | "dahomey";

export const SHAPE_FAMILY_LABELS: Record<ShapeFamily, string> = {
  organique: "Organiques",
  geometrique: "Géométriques",
  dahomey: "Dahomey et Fa",
};

type ShapeDef = { label: string; family: ShapeFamily; sample: (t: number) => Point; note?: string };

const DEFS = {
  // Cojeev's signature silhouettes.
  daisy: { label: "Marguerite", family: "organique", sample: radial((t) => 35 + 10 * Math.cos(12 * t)) },
  petal: { label: "Pétales", family: "organique", sample: radial((t) => 32 + 14 * Math.cos(7 * t)) },
  aster: { label: "Aster", family: "organique", sample: radial((t) => 29 + 16 * Math.pow((1 + Math.cos(9 * t)) / 2, 1.6)) },
  sunburst: { label: "Soleil", family: "organique", sample: radial((t) => 39 + 7 * Math.cos(24 * t)) },
  clover: { label: "Trèfle", family: "organique", sample: radial((t) => 35 + 10 * Math.cos(4 * t)) },
  cloud: { label: "Nuage", family: "organique", sample: radial((t) => 37 + 7 * Math.cos(3 * t - 0.8), 1, 0.82) },
  pebble: { label: "Galet", family: "organique", sample: radial((t) => 38 + 5 * Math.cos(3 * t + 0.6) + 2 * Math.sin(5 * t)) },
  "pebble-tall": { label: "Galet haut", family: "organique", sample: radial((t) => 38 + 5 * Math.cos(3 * t + 0.2) + 2 * Math.sin(2 * t), 0.68, 1) },
  ribbon: { label: "Ruban", family: "organique", sample: radial((t) => 29 + 15 * Math.cos(2 * t) + 2 * Math.sin(5 * t), 1, 0.82) },
  scallop: {
    label: "Festons",
    family: "organique",
    sample: radial((t) => 36 / Math.pow(Math.pow(Math.abs(Math.cos(t)), 6) + Math.pow(Math.abs(Math.sin(t)), 6), 1 / 6) + 2.2 * Math.cos(16 * t)),
  },
  cushion: { label: "Coussin", family: "organique", sample: radial((t) => 37 - 5 * Math.cos(4 * t) + 1.5 * Math.cos(8 * t)) },
  seed: { label: "Graine", family: "organique", sample: radial((t) => 34 + 8 * Math.cos(3 * t) + 4 * Math.sin(2 * t)) },

  // Geometric silhouettes, every corner softened so they morph with the others.
  circle: { label: "Cercle", family: "geometrique", sample: radial(() => 40) },
  squircle: { label: "Squircle", family: "geometrique", sample: radial(superellipse(4.2)) },
  hexagon: { label: "Hexagone", family: "geometrique", sample: radial(polygon(6, 0.12)) },
  diamond: { label: "Losange", family: "geometrique", sample: radial(superellipse(1.35), 0.86, 1) },
  drop: { label: "Goutte", family: "geometrique", sample: radial((t) => 31 + 13 * Math.pow((1 - Math.sin(t)) / 2, 3.2)) },
  heart: {
    label: "Cœur",
    family: "geometrique",
    sample: (t) => [16 * Math.pow(Math.sin(t), 3), -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))],
  },
  "star-5": { label: "Étoile", family: "geometrique", sample: radial((t) => 27 + 17 * Math.pow((1 + Math.cos(5 * (t + Math.PI / 2))) / 2, 1.8)) },
  "star-8": { label: "Étoile à huit", family: "geometrique", sample: radial((t) => 31 + 13 * Math.pow((1 + Math.cos(8 * t)) / 2, 2.4)) },
  flower: { label: "Fleur", family: "geometrique", sample: radial((t) => 30 + 14 * Math.pow(Math.abs(Math.cos(3 * t)), 0.7)) },
  gear: { label: "Engrenage", family: "geometrique", sample: radial((t) => 37 + 5 * Math.tanh(3.2 * Math.cos(10 * t))) },

  // Dahomey and Fa.
  rosette: {
    label: "Rosette du Dahomey",
    family: "dahomey",
    note: "Les huit lobes de la rosette de Dahomey Design, le sceau des choix validés.",
    sample: radial((t) => {
      const d = fromNearest(t, TAU / 8, -Math.PI / 2) / (Math.PI / 8);
      return 36 + 8 * Math.sqrt(Math.max(0, 1 - d * d));
    }),
  },
  "fa-tray": {
    label: "Plateau du Fa",
    family: "dahomey",
    note: "Le plateau rond de la divination Fa, son bord finement sculpté.",
    sample: radial((t) => 41 + 1.5 * Math.cos(32 * t)),
  },
  "fa-kernel": {
    label: "Noix de palme",
    family: "dahomey",
    note: "La noix de palme que le bokɔnɔ manipule pour tirer les signes du Fa.",
    sample: radial((t) => 40 + 3.5 * Math.sin(t), 0.78, 1),
  },
  "fa-cowrie": {
    label: "Cauri",
    family: "dahomey",
    note: "Le cauri, coquillage de la divination et ancienne monnaie du golfe du Bénin.",
    sample: radial(superellipse(1.7), 0.64, 1),
  },
  "fa-mark": {
    label: "Marque du Fa",
    family: "dahomey",
    note: "Une marque simple (I) d'un signe du Fa : la barre arrondie que trace le devin.",
    sample: radial(superellipse(6), 1, 0.4),
  },
  "fa-double": {
    label: "Marque double",
    family: "dahomey",
    note: "La marque double (II) d'un signe du Fa, ses deux barres réunies en une forme.",
    sample: radial((t) => superellipse(5)(t) - 9 * Math.pow(Math.abs(Math.sin(t)), 12), 0.5, 1),
  },
  calabash: {
    label: "Calebasse",
    family: "dahomey",
    note: "La calebasse, panse ronde et col étroit, gravée dans tout le Bénin.",
    sample: radial((t) => 25 + 17 * Math.pow((1 + Math.sin(t)) / 2, 0.9) + 6 * Math.pow((1 - Math.sin(t)) / 2, 14)),
  },
} satisfies Record<string, ShapeDef>;

export type ShapeName = keyof typeof DEFS;

export type ShapeInfo = { name: ShapeName; label: string; family: ShapeFamily; note?: string; path: string; points: Point[] };

export const SHAPES: Record<ShapeName, ShapeInfo> = Object.fromEntries(
  Object.entries(DEFS).map(([name, def]) => {
    const d = def as ShapeDef;
    const points = samplePoints(d.sample);
    return [name, { name, label: d.label, family: d.family, note: d.note, points, path: contourPath(points) }];
  }),
) as Record<ShapeName, ShapeInfo>;

export const SHAPE_NAMES = Object.keys(DEFS) as ShapeName[];

export const isShapeName = (value: unknown): value is ShapeName => typeof value === "string" && Object.hasOwn(DEFS, value);

/** The same silhouette, scaled about the centre: the far end of a breath. */
export function scaledPoints(points: readonly Point[], k: number): Point[] {
  return points.map(([x, y]) => [50 + (x - 50) * k, 50 + (y - 50) * k] as const);
}

/** Points between `a` and `b` (same length), at `t` from 0 to 1. */
export function mixPoints(a: readonly Point[], b: readonly Point[], t: number): Point[] {
  return a.map(([x, y], i) => [x + (b[i][0] - x) * t, y + (b[i][1] - y) * t] as const);
}
