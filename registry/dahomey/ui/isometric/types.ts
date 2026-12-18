/**
 * Isometric figures: the data a figure is made of. A figure is plain data
 * (parts, groups, metadata); the engine draws it, the component animates it.
 *
 * World space: x and y on the ground, z up. With the default camera, +x runs
 * down to the right and +y down to the left, so the corner with the largest
 * x + y is nearest the viewer. Parts are painted in the order they are listed:
 * list them back to front (far corner first, low before high).
 */

export type Vec3 = [number, number, number];

/** Which colour a part takes in the two-tone, duotone and fill styles. */
export type Tone = "base" | "accent";

type PartCommon = {
  /** The group the part moves with. Parts without a group never move. */
  group?: string;
  tone?: Tone;
};

/** A rounded box: `at` is its lowest corner (min x, min y, base z), `size` its width, depth and height. */
export type BoxPart = PartCommon & {
  kind: "box";
  at: Vec3;
  size: Vec3;
  /** Corner radius, cut to half the shorter side. Default 2. */
  r?: number;
  /** Inset of the dim crease under the top edge. Default 1.2. */
  inset?: number;
};

/**
 * A cylinder or a cone standing on its base: `at` is the centre of the base.
 * `top` is the radius of the top (default `radius`: a cylinder).
 */
export type CylinderPart = PartCommon & {
  kind: "cyl";
  at: Vec3;
  radius: number;
  h: number;
  top?: number;
  inset?: number;
  /**
   * The cylinder's axis. "z" (default) stands it up. "x" or "y" lays it down (a wheel, a pipe,
   * a roll): `at` is then the centre of its far cap and it runs `h` along the axis.
   */
  axis?: "x" | "y" | "z";
  /** Standing only: extra [height above the base, radius] rings the outline passes through (a bulge, a bottle). */
  rings?: [number, number][];
};

/**
 * A convex footprint pushed up (a pie slice, a hull, a hexagon): `points` are [x, y] on the
 * ground, in order, from `z` to `z + h`. `top` scales the top around the footprint's centre
 * (below 1: it tapers; above 1: it flares).
 */
export type SlabPart = PartCommon & {
  kind: "slab";
  points: [number, number][];
  z: number;
  h: number;
  top?: number;
  /** Fillet radius of the footprint corners. Default 1. */
  r?: number;
};

/**
 * A rounded block whose top is smaller than its foot (a hipped roof, a plinth, a mound).
 * `at` is the lowest corner of the foot, `size` the foot and height; `top` is the top's
 * width and depth, centred over the foot.
 */
export type TaperPart = PartCommon & {
  kind: "taper";
  at: Vec3;
  size: Vec3;
  top: [number, number];
  r?: number;
};

/**
 * A convex profile pushed along an axis (a gable roof, a wedge, a ramp, a hull).
 * `profile` is a list of [u, z] points, u running along the other ground axis
 * (y when the axis is x, x when the axis is y). The part spans `from` → `to` on the axis.
 * `ridges` are profile vertices whose edge along the axis is drawn as a dim line.
 */
export type ExtrudePart = PartCommon & {
  kind: "extrude";
  axis: "x" | "y";
  from: number;
  to: number;
  profile: [number, number][];
  /** Fillet radius of the profile corners. Default 1. */
  r?: number;
  ridges?: number[];
};

/**
 * A flat rounded rectangle lying on one face: `face` "x" is the plane x = at (u = y, v = z),
 * "y" the plane y = at (u = x, v = z), "z" the plane z = at (u = x, v = y).
 * A plate (`plate: true`) is filled and hides what is behind it; otherwise it is an outline.
 */
export type PanelPart = PartCommon & {
  kind: "panel";
  face: "x" | "y" | "z";
  at: number;
  rect: [number, number, number, number];
  r?: number;
  plate?: boolean;
  /** Draws the outline at full strength instead of dim. */
  strong?: boolean;
};

/** A polyline in world space: cables, poles, ropes, chart lines. */
export type LinePart = PartCommon & {
  kind: "line";
  points: Vec3[];
  closed?: boolean;
  strong?: boolean;
  /**
   * For a two-point line only: the groups its start and its end follow (null stays put).
   * The line stretches between them instead of moving whole, so a link stays attached
   * to the node it joins, a string to the fruit it holds.
   */
  ends?: [string | null, string | null];
};

/** Small round marks in world space: lights, rivets, dot codes. */
export type DotsPart = PartCommon & {
  kind: "dots";
  points: Vec3[];
  /** "on" is the accent colour, "m" the ink, "off" the dim ink. Default "m". */
  level?: "on" | "m" | "off";
  /** Radius in viewBox units. Default 1.4. */
  size?: number;
};

/** A ball: foliage, a globe, a head. `at` is its centre. */
export type SpherePart = PartCommon & {
  kind: "sphere";
  at: Vec3;
  radius: number;
};

export type Part = BoxPart | CylinderPart | SlabPart | TaperPart | ExtrudePart | PanelPart | LinePart | DotsPart | SpherePart;

/** How a group answers the pointer: the move it makes when it is the one chosen. */
export type Group = {
  move: Vec3;
};

export const ISO_CATEGORIES = [
  "donnees",
  "code",
  "ia",
  "fichiers",
  "interface",
  "graphiques",
  "commerce",
  "logistique",
  "industrie",
  "bureau",
  "maison",
  "afrique",
  "finance",
  "sante",
  "education",
  "transport",
  "energie",
  "nature",
  "communication",
  "securite",
] as const;

export type IsoCategory = (typeof ISO_CATEGORIES)[number];

export const ISO_CATEGORY_LABELS: Record<IsoCategory, string> = {
  donnees: "Données et infrastructure",
  code: "Code et web",
  ia: "IA",
  fichiers: "Fichiers",
  interface: "Interface",
  graphiques: "Graphiques",
  commerce: "Commerce",
  logistique: "Logistique",
  industrie: "Industrie",
  bureau: "Bureau",
  maison: "Maison",
  afrique: "Afrique de l'Ouest",
  finance: "Finance",
  sante: "Santé",
  education: "Éducation",
  transport: "Transport",
  energie: "Énergie",
  nature: "Nature",
  communication: "Communication",
  securite: "Sécurité",
};

export type Figure = {
  /** Kebab-case, unique: the file name and the registry item `iso-<slug>`. */
  slug: string;
  /** French title, shown on the card. */
  title: string;
  /** One French sentence: what the drawing shows and what the pointer does. */
  description: string;
  category: IsoCategory;
  /** French keywords, lowercase, for search. */
  tags: string[];
  pro: boolean;
  parts: Part[];
  /** The groups that answer the pointer, by id. A part joins one with `group`. */
  groups: Record<string, Group>;
  /** The group lit at rest, where the eye should start. Default: the first group. */
  mark?: string;
  /** 0 to 1: how far the groups not chosen follow the chosen one, staggered by distance. Default 0. */
  spread?: number;
};

export const ISO_STYLES = ["stroke", "two-tone", "duotone", "fill", "dots"] as const;
export type IsoStyle = (typeof ISO_STYLES)[number];

export const ISO_STYLE_LABELS: Record<IsoStyle, string> = {
  stroke: "Trait",
  "two-tone": "Deux tons",
  duotone: "Duotone",
  fill: "Plein",
  dots: "Pointillé",
};
