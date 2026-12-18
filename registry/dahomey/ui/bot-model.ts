/*
 * Bot avatars: the model and the drawing, without React.
 *
 * A bot is a set of parts (head, eyes, mouth, antenna, ears, accessory, colours) picked from a
 * seed by a small deterministic PRNG, so the same seed always gives the same bot. The drawing
 * is a tree of SVG nodes painted by role (body, panel, eye, pupil…), which the React component
 * renders live with the theme's CSS variables, and which botSvg / botReact turn into files.
 * The viewBox is 100 × 100.
 */

export const BOT_HEADS = ["round", "square", "capsule", "hex", "orb", "octagon", "dome", "tv", "shield", "bucket"] as const;
export const BOT_EYES = ["almond", "screen", "dots", "visor", "single", "ring", "pill", "happy", "square", "wide"] as const;
export const BOT_MOUTHS = ["none", "smile", "grille", "line", "open", "zigzag", "teeth", "smirk", "holes", "grin"] as const;
export const BOT_ANTENNAE = ["none", "ball", "double", "bolt", "dish", "ring", "sprout", "bulb", "fork", "crest"] as const;
export const BOT_EARS = ["none", "bolts", "headphones", "fins", "pads", "rings", "pointed", "rods", "vents"] as const;
export const BOT_ACCESSORIES = ["none", "cheeks", "brows", "fa", "monocle", "mustache", "bowtie", "screw", "freckles", "collar"] as const;
/** Body colours: the theme's three brand colours, or its ink (foreground). */
export const BOT_TONES = ["primary", "brand-2", "brand-3", "ink"] as const;
/** Accent colours (antenna tips, cheeks, bow ties): the three brand colours. */
export const BOT_ACCENTS = ["primary", "brand-2", "brand-3"] as const;
export const BOT_STYLES = ["flat", "line", "duotone"] as const;
export const BOT_STATES = ["idle", "thinking", "speaking", "listening"] as const;

export type BotHead = (typeof BOT_HEADS)[number];
export type BotEyes = (typeof BOT_EYES)[number];
export type BotMouth = (typeof BOT_MOUTHS)[number];
export type BotAntenna = (typeof BOT_ANTENNAE)[number];
export type BotEars = (typeof BOT_EARS)[number];
export type BotAccessory = (typeof BOT_ACCESSORIES)[number];
export type BotTone = (typeof BOT_TONES)[number];
export type BotAccent = (typeof BOT_ACCENTS)[number];
export type BotStyle = (typeof BOT_STYLES)[number];
export type BotState = (typeof BOT_STATES)[number];

export type BotParts = {
  head: BotHead;
  eyes: BotEyes;
  mouth: BotMouth;
  antenna: BotAntenna;
  ears: BotEars;
  accessory: BotAccessory;
  tone: BotTone;
  accent: BotAccent;
  /** The Fa sign drawn by the `fa` accessory, 0 to 255. */
  sign: number;
};

/** Every option of every part, in the order of BotParts. */
export const BOT_PARTS = {
  head: BOT_HEADS,
  eyes: BOT_EYES,
  mouth: BOT_MOUTHS,
  antenna: BOT_ANTENNAE,
  ears: BOT_EARS,
  accessory: BOT_ACCESSORIES,
  tone: BOT_TONES,
  accent: BOT_ACCENTS,
} as const;

export type BotPartName = keyof typeof BOT_PARTS;

/**
 * Number of distinct bots a seed can give: shapes × colour pairs (the accent always differs
 * from the body's colour). Fa signs are not counted.
 */
export const BOT_COMBINATIONS =
  [BOT_HEADS, BOT_EYES, BOT_MOUTHS, BOT_ANTENNAE, BOT_EARS, BOT_ACCESSORIES].reduce((n, list) => n * list.length, 1) *
  BOT_TONES.reduce((n, tone) => n + BOT_ACCENTS.filter((a) => a !== tone).length, 0);

/** FNV-1a, 32 bits, over the UTF-16 code units of `text`. */
export function botHash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** mulberry32: a small, fast PRNG; the same state gives the same numbers everywhere. */
function prng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The bot of a seed: any string (a name, an agent id) always gives the same parts. */
export function botFromSeed(seed: string): BotParts {
  const next = prng(botHash(seed));
  const pick = <T,>(list: readonly T[]) => list[Math.floor(next() * list.length)];
  const head = pick(BOT_HEADS);
  const eyes = pick(BOT_EYES);
  const mouth = pick(BOT_MOUTHS);
  const antenna = pick(BOT_ANTENNAE);
  const ears = pick(BOT_EARS);
  const accessory = pick(BOT_ACCESSORIES);
  const tone = pick(BOT_TONES);
  // The accent differs from the body's colour.
  const accents = BOT_ACCENTS.filter((a) => a !== tone);
  const accent = pick(accents);
  const sign = Math.floor(next() * 256);
  return { head, eyes, mouth, antenna, ears, accessory, tone, accent, sign };
}

/** The bot of `seed` with some parts chosen by hand. */
export function resolveBot(seed: string, parts: Partial<BotParts> = {}): BotParts {
  return { ...botFromSeed(seed), ...parts };
}

/** Blink period and phase of a seed, in seconds, so a row of bots never blinks in step. */
export function blinkTiming(seed: string): { period: number; delay: number } {
  const h = botHash(`${seed}·blink`);
  const period = 4 + (h % 2500) / 1000;
  return { period: Math.round(period * 100) / 100, delay: -Math.round(((h >>> 12) % 4000) / 10) / 100 };
}

/* ------------------------------------------------------------------------------------------ */
/* Drawing                                                                                    */
/* ------------------------------------------------------------------------------------------ */

/** How a shape is painted; each style maps the roles to colours (see paints). */
type Role =
  | "tile"
  | "body"
  | "body2"
  | "stem"
  | "line"
  | "panel"
  | "eye"
  | "pupil"
  | "lit"
  | "litline"
  | "mark"
  | "accent"
  | "accentline";

type Tag = "path" | "circle" | "rect" | "ellipse" | "g";
type Attrs = Record<string, string | number>;
type Shape = { tag: Exclude<Tag, "g">; a: Attrs; role: Role; sw?: number } | { tag: "g"; a: Attrs; kids: Shape[] };

/** A node of the drawing: an SVG element, its attributes, its children; groups carry an id. */
export type BotNode = { tag: Tag; attrs: Attrs; id?: BotLayer; children?: BotNode[] };

export type BotLayer =
  | "tile"
  | "tilt"
  | "ears"
  | "back"
  | "antenna"
  | "head"
  | "face"
  | "socket"
  | "gaze"
  | "blink"
  | "pupils"
  | "mouth"
  | "speech"
  | "think"
  | "waves"
  | "accessory";

const p = (d: string, role: Role, sw?: number): Shape => ({ tag: "path", a: { d }, role, sw });
const c = (cx: number, cy: number, r: number, role: Role, sw?: number): Shape => ({ tag: "circle", a: { cx, cy, r }, role, sw });
const r = (x: number, y: number, width: number, height: number, rx: number, role: Role): Shape => ({
  tag: "rect",
  a: { x, y, width, height, rx },
  role,
});
const n = (v: number) => Math.round(v * 100) / 100;
/** The same shapes, mirrored across the vertical axis: the right ear from the left one. */
const both = (shapes: Shape[]): Shape[] => [...shapes, { tag: "g", a: { transform: "matrix(-1 0 0 1 100 0)" }, kids: shapes }];

type HeadGeometry = {
  /** y of the head's top at x = 50, where the antenna stands. */
  top: number;
  /** Half width at y = 57, where the ears are. */
  side: number;
  shapes: Shape[];
};

const HEADS: Record<BotHead, HeadGeometry> = {
  round: { top: 30, side: 28, shapes: [r(22, 30, 56, 54, 20, "body")] },
  square: { top: 30, side: 28, shapes: [r(22, 30, 56, 54, 7, "body")] },
  capsule: { top: 35, side: 33, shapes: [r(17, 35, 66, 44, 22, "body")] },
  hex: { top: 30, side: 29, shapes: [p("M37 30H63L79 57L63 84H37L21 57Z", "body")] },
  orb: { top: 29, side: 28, shapes: [r(40, 80, 20, 9, 3, "body2"), c(50, 57, 28, "body")] },
  octagon: { top: 30, side: 28, shapes: [p("M38 30H62L78 46V68L62 84H38L22 68V46Z", "body")] },
  dome: { top: 30, side: 28, shapes: [p("M22 84V58A28 28 0 0 1 78 58V84Z", "body")] },
  tv: { top: 34, side: 35, shapes: [r(30, 79, 8, 7, 2, "body2"), r(62, 79, 8, 7, 2, "body2"), r(15, 34, 70, 48, 10, "body")] },
  shield: { top: 30, side: 28, shapes: [p("M22 30H78V58C78 74 66 82 50 86C34 82 22 74 22 58Z", "body")] },
  bucket: { top: 30, side: 24, shapes: [p("M31 30H69L78 84H22Z", "body")] },
};

const EY = 54;
const EYE_X = [39, 61] as const;

type EyeGeometry = {
  /** Static plates the eyes sit in (screens, visors): they never blink. */
  socket?: Shape[];
  /** What closes when the bot blinks. */
  lids: Shape[];
  /** What looks at the pointer (and blinks). */
  pupils: Shape[];
};

const EYES: Record<BotEyes, EyeGeometry> = {
  // Ifa's eyes: a wide almond, its lower lid smiling, with a round pupil.
  almond: {
    lids: EYE_X.map((x) => p(`M${x - 7.5} ${EY}Q${x} ${EY - 9} ${x + 7.5} ${EY}Q${x} ${EY + 5} ${x - 7.5} ${EY}Z`, "eye")),
    pupils: EYE_X.map((x) => c(x, EY - 0.8, 2.6, "pupil")),
  },
  screen: {
    socket: [r(27, 44, 46, 20, 7, "panel")],
    lids: [],
    pupils: EYE_X.map((x) => r(x - 3.5, EY - 4, 7, 8, 2.5, "lit")),
  },
  dots: { lids: [], pupils: EYE_X.map((x) => c(x, EY, 4.2, "mark")) },
  visor: { socket: [r(24, 47, 52, 13, 6.5, "panel")], lids: [], pupils: [r(43, 50.5, 14, 6, 3, "lit")] },
  single: { lids: [c(50, EY, 10, "eye")], pupils: [c(50, EY, 4.5, "pupil")] },
  ring: { lids: EYE_X.map((x) => c(x, EY, 5.5, "line")), pupils: EYE_X.map((x) => c(x, EY, 2, "mark")) },
  pill: { lids: [], pupils: EYE_X.map((x) => r(x - 2.6, EY - 6, 5.2, 12, 2.6, "mark")) },
  happy: { lids: [], pupils: EYE_X.map((x) => p(`M${x - 6} ${EY + 2}Q${x} ${EY - 7} ${x + 6} ${EY + 2}`, "line")) },
  square: {
    lids: EYE_X.map((x) => r(x - 5.5, EY - 5.5, 11, 11, 2.5, "eye")),
    pupils: EYE_X.map((x) => r(x - 2.2, EY - 2.2, 4.4, 4.4, 1, "pupil")),
  },
  wide: { lids: EYE_X.map((x) => c(x, EY, 6.5, "eye")), pupils: EYE_X.map((x) => c(x, EY, 2.8, "pupil")) },
};

const MY = 71;

const MOUTHS: Record<BotMouth, Shape[]> = {
  none: [],
  smile: [p("M41 69Q50 77 59 69", "line")],
  grille: [r(38, 66, 24, 9, 2.5, "panel"), p("M44 67.5V73.5M50 67.5V73.5M56 67.5V73.5", "litline", 1.6)],
  line: [p("M41 71H59", "line")],
  open: [{ tag: "ellipse", a: { cx: 50, cy: MY, rx: 5, ry: 3.5 }, role: "panel" }],
  zigzag: [p("M40 71L44 68L48 73L52 68L56 73L60 70", "line")],
  teeth: [r(39, 66, 22, 10, 3, "panel"), p("M40 71H60M44.5 66.5V75.5M50 66.5V75.5M55.5 66.5V75.5", "litline", 1.4)],
  smirk: [p("M42 72Q51 75 58 67", "line")],
  holes: [43, 50, 57].map((x) => c(x, MY, 1.7, "mark")),
  grin: [p("M41 68H59Q59 77 50 77Q41 77 41 68Z", "panel")],
};

/** Antennae stand on the head's top, `t`; they are drawn behind the head. */
const ANTENNAE: Record<BotAntenna, (t: number) => Shape[]> = {
  none: () => [],
  ball: (t) => [p(`M50 ${t + 2}V${t - 12}`, "stem"), c(50, t - 15, 3.6, "accent")],
  double: (t) => both([p(`M44 ${t + 2}L38 ${t - 11}`, "stem"), c(37, t - 13, 2.8, "accent")]),
  bolt: (t) => [p(`M50 ${t + 2}L46 ${t - 6}L54 ${t - 10}L49 ${t - 17}`, "stem"), c(49, t - 18, 1.9, "accent")],
  dish: (t) => [p(`M50 ${t + 2}V${t - 9}`, "stem"), p(`M40 ${t - 15}Q50 ${t - 5} 60 ${t - 15}`, "stem"), c(50, t - 17, 2.2, "accent")],
  ring: (t) => [p(`M50 ${t + 2}V${t - 8}`, "stem"), c(50, t - 14, 5.5, "accentline")],
  sprout: (t) => [
    p(`M50 ${t + 2}Q49 ${t - 7} 50 ${t - 12}`, "stem"),
    p(`M50 ${t - 12}Q42 ${t - 21} 36 ${t - 15}Q43 ${t - 9} 50 ${t - 12}Z`, "accent"),
    p(`M50 ${t - 12}Q57 ${t - 23} 64 ${t - 18}Q57 ${t - 10} 50 ${t - 12}Z`, "accent"),
  ],
  bulb: (t) => [r(45.5, t - 6, 9, 8, 2, "body2"), c(50, t - 11.5, 5.5, "accent")],
  fork: (t) => [
    p(`M50 ${t + 2}V${t - 18}M43 ${t - 11}H57M43 ${t - 11}V${t - 16}M57 ${t - 11}V${t - 16}`, "stem"),
    ...[43, 50, 57].map((x) => c(x, x === 50 ? t - 19 : t - 17, 1.8, "accent")),
  ],
  crest: (t) => [r(39, t - 7, 6, 10, 3, "accent"), r(47, t - 12, 6, 15, 3, "accent"), r(55, t - 7, 6, 10, 3, "accent")],
};

/** Ears, from the head's half width `s` and top `t`; drawn behind the head, left then mirrored. */
const EARS: Record<BotEars, (s: number, t: number) => Shape[]> = {
  none: () => [],
  bolts: (s) => both([c(50 - s - 1, 57, 6, "body2"), c(50 - s - 2.5, 57, 1.8, "mark")]),
  headphones: (s, t) => [
    p(`M${50 - s - 3} 57C${50 - s - 3} ${t - 16} ${50 + s + 3} ${t - 16} ${50 + s + 3} 57`, "stem", 3.4),
    ...both([r(50 - s - 7, 48, 9, 18, 4, "body2")]),
  ],
  fins: (s) => both([p(`M${50 - s + 2} 49L${50 - s - 9} 54L${50 - s - 9} 61L${50 - s + 2} 65Z`, "body2")]),
  pads: (s) => both([r(50 - s - 6, 49, 9, 16, 3, "body2")]),
  rings: (s) => both([p(`M${50 - s + 1} 57H${50 - s - 1.5}`, "stem"), c(50 - s - 6.5, 57, 5, "accentline")]),
  pointed: (_s, t) => both([p(`M40 ${t + 10}L25 ${t - 6}L27 ${t + 16}Z`, "body2")]),
  rods: (s) => both([p(`M${50 - s + 1} 57H${50 - s - 8}`, "stem"), c(50 - s - 9.5, 57, 2.8, "accent")]),
  vents: (s) => both([p(`M${50 - s + 1} 52H${50 - s - 5}M${50 - s + 1} 57H${50 - s - 6.5}M${50 - s + 1} 62H${50 - s - 5}`, "stem")]),
};

type AccessoryGeometry = { layer: "back" | "head" | "face"; shapes: (t: number, sign: number, eyes: BotEyes) => Shape[] };

const ACCESSORIES: Record<BotAccessory, AccessoryGeometry> = {
  none: { layer: "face", shapes: () => [] },
  cheeks: { layer: "face", shapes: () => [c(33, 64, 3.4, "accent"), c(67, 64, 3.4, "accent")] },
  brows: { layer: "face", shapes: () => [p("M32 41L44 39.5M56 39.5L68 41", "line")] },
  // A Fa sign on the forehead: two columns of four marks, each single or double.
  fa: {
    layer: "head",
    shapes: (t, sign) =>
      Array.from({ length: 8 }, (_, i) => {
        const x = i < 4 ? 46.5 : 53.5;
        const y = t + 4 + (i % 4) * 2.4;
        const double = ((sign >> (7 - i)) & 1) === 1;
        return double ? [c(x - 1.1, y, 0.75, "mark"), c(x + 1.1, y, 0.75, "mark")] : [c(x, y, 0.8, "mark")];
      }).flat(),
  },
  monocle: {
    layer: "face",
    // Around the right eye, or around the one eye.
    shapes: (_t, _sign, eyes) => {
      const x = eyes === "single" ? 50 : 61;
      const rad = eyes === "single" ? 12.5 : 8.5;
      return [c(x, EY, rad, "accentline"), p(`M${x + rad} ${EY + 1}Q${x + rad + 3.5} ${EY + 11} ${x + rad - 1.5} ${EY + 23}`, "accentline", 1.2)];
    },
  },
  mustache: { layer: "face", shapes: () => [p("M50 65Q44 60.5 38.5 66Q44 66.8 50 65.6Q56 66.8 61.5 66Q56 60.5 50 65Z", "panel")] },
  bowtie: { layer: "head", shapes: () => [p("M50 89L41.5 84.5V93.5ZM50 89L58.5 84.5V93.5Z", "accent"), c(50, 89, 2.3, "accent")] },
  screw: { layer: "head", shapes: (t) => [c(50, t + 7, 3.3, "body2"), p(`M48 ${t + 7}H52M50 ${t + 5}V${t + 9}`, "line", 1.2)] },
  freckles: {
    layer: "face",
    shapes: () => [33, 36, 39, 61, 64, 67].map((x, i) => c(x, i % 3 === 1 ? 64.6 : 62.2, 0.95, "mark")),
  },
  collar: { layer: "back", shapes: () => [r(35, 81, 30, 10, 4, "body2")] },
};

/** Bars, dots and waves drawn by the states. */
function speechBars(): Shape[] {
  return [5, 8, 10, 8, 5].map((h, i) => r(n(40.9 + i * 3.9), n(MY - h / 2), 2.6, h, 1.3, "mark"));
}
function thinkDots(): Shape[] {
  return [44, 50, 56].map((x) => c(x, MY, 1.9, "mark"));
}
function listenWaves(s: number): Shape[] {
  const x = Math.max(6.5, 50 - s - 10);
  return both([p(`M${x} 51Q${x - 3} 57 ${x} 63`, "accentline", 2.2), p(`M${n(x - 4.5)} 47Q${n(x - 9)} 57 ${n(x - 4.5)} 67`, "accentline", 2.2)]);
}

/* ------------------------------------------------------------------------------------------ */
/* Paint                                                                                      */
/* ------------------------------------------------------------------------------------------ */

/** The four colours a bot is painted with. Live: CSS expressions; in files: hex. */
export type BotColors = { body: string; accent: string; paper: string; ink: string };

/** Mixes `a` into `b`, `t` being the share of `a` (0 to 1). */
export type Mixer = (a: string, b: string, t: number) => string;

export const cssMix: Mixer = (a, b, t) => `color-mix(in srgb, ${a} ${Math.round(t * 100)}%, ${b})`;

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** `#rgb` or `#rrggbb` as [r, g, b], or null. */
export function parseHex(value: string): [number, number, number] | null {
  const v = value.trim();
  if (!HEX.test(v)) return null;
  const full = v.length === 4 ? v.slice(1).replace(/./g, (ch) => ch + ch) : v.slice(1);
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [number, number, number];
}

export const hexMix: Mixer = (a, b, t) => {
  const pa = parseHex(a);
  const pb = parseHex(b);
  if (!pa || !pb) return a;
  return "#" + pa.map((v, i) => Math.round(v * t + pb[i] * (1 - t)).toString(16).padStart(2, "0")).join("");
};

type Paint = { fill: string; stroke?: string; width?: number };

/** What each role is painted with, for a style. `tile` says whether the bot sits on its tile. */
function paints(style: BotStyle, k: BotColors, mix: Mixer, tile: boolean): Record<Role, Paint> {
  const none = "none";
  if (style === "line") {
    const bg = tile ? mix(k.body, k.paper, 0.1) : k.paper;
    return {
      tile: { fill: bg },
      body: { fill: bg, stroke: k.body, width: 2.6 },
      body2: { fill: bg, stroke: k.body, width: 2.6 },
      stem: { fill: none, stroke: k.body, width: 2.6 },
      line: { fill: none, stroke: k.body, width: 2.6 },
      panel: { fill: bg, stroke: k.body, width: 2.2 },
      eye: { fill: bg, stroke: k.body, width: 2.2 },
      pupil: { fill: k.body },
      lit: { fill: k.body },
      litline: { fill: none, stroke: k.body },
      mark: { fill: k.body },
      accent: { fill: k.accent },
      accentline: { fill: none, stroke: k.accent, width: 2.4 },
    };
  }
  if (style === "duotone") {
    return {
      tile: { fill: mix(k.body, k.paper, 0.12) },
      body: { fill: mix(k.body, k.paper, 0.28), stroke: k.body, width: 2.4 },
      body2: { fill: mix(k.body, k.paper, 0.5), stroke: k.body, width: 2.4 },
      stem: { fill: none, stroke: k.body, width: 2.6 },
      line: { fill: none, stroke: k.body, width: 2.6 },
      panel: { fill: k.body, stroke: k.body, width: 1 },
      eye: { fill: k.paper, stroke: k.body, width: 2 },
      pupil: { fill: k.body },
      lit: { fill: k.paper },
      litline: { fill: none, stroke: k.paper },
      mark: { fill: k.body },
      accent: { fill: k.accent },
      accentline: { fill: none, stroke: k.accent, width: 2.4 },
    };
  }
  const shade = mix(k.body, k.ink, 0.72);
  return {
    tile: { fill: mix(k.body, k.paper, 0.18) },
    body: { fill: k.body, stroke: k.body, width: 2.4 },
    body2: { fill: shade, stroke: shade, width: 2 },
    stem: { fill: none, stroke: shade, width: 2.6 },
    line: { fill: none, stroke: k.paper, width: 2.6 },
    panel: { fill: k.paper, stroke: k.paper, width: 1 },
    eye: { fill: k.paper },
    pupil: { fill: k.body },
    lit: { fill: k.body },
    litline: { fill: none, stroke: k.body },
    mark: { fill: k.paper },
    accent: { fill: k.accent },
    accentline: { fill: none, stroke: k.accent, width: 2.4 },
  };
}

function paintShape(shape: Shape, roles: Record<Role, Paint>): BotNode {
  if (shape.tag === "g") return { tag: "g", attrs: shape.a, children: shape.kids.map((s) => paintShape(s, roles)) };
  const paint = roles[shape.role];
  const attrs: Attrs = { ...shape.a, fill: paint.fill };
  if (paint.stroke) {
    attrs.stroke = paint.stroke;
    attrs["stroke-width"] = shape.sw ?? paint.width ?? 2;
  }
  return { tag: shape.tag, attrs };
}

export type DrawOptions = {
  style?: BotStyle;
  /** The tinted square (or circle) behind the bot. */
  background?: boolean;
  shape?: "rounded" | "circle";
  /** Adds the parts a state animates: speech bars, thinking dots, listening waves. */
  state?: BotState;
};

/**
 * The bot as a tree of SVG nodes, painted with `colors` mixed by `mix`. Groups carry the ids
 * the component animates: blink (lids and pupils), pupils (follow the pointer), gaze, face…
 */
export function drawBot(parts: BotParts, colors: BotColors, mix: Mixer, options: DrawOptions = {}): BotNode[] {
  const style = options.style ?? "flat";
  const background = options.background ?? true;
  const state = options.state ?? "idle";
  const roles = paints(style, colors, mix, background);
  const head = HEADS[parts.head] ?? HEADS.round;
  const eyes = EYES[parts.eyes] ?? EYES.almond;
  const accessory = ACCESSORIES[parts.accessory] ?? ACCESSORIES.none;
  const sign = Math.max(0, Math.min(255, Math.round(parts.sign ?? 0)));
  const paint = (shapes: Shape[]) => shapes.map((s) => paintShape(s, roles));
  const group = (id: BotLayer, children: BotNode[], attrs: Attrs = {}): BotNode => ({ tag: "g", id, attrs: { ...attrs }, children });
  const acc = (layer: AccessoryGeometry["layer"]) => (accessory.layer === layer ? paint(accessory.shapes(head.top, sign, parts.eyes)) : []);

  const mouthHidden = state === "speaking" || state === "thinking";
  const face: BotNode[] = [];
  if (eyes.socket) face.push(group("socket", paint(eyes.socket)));
  face.push(group("gaze", [group("blink", [...paint(eyes.lids), group("pupils", paint(eyes.pupils))])]));
  face.push(group("mouth", paint(MOUTHS[parts.mouth] ?? []), mouthHidden ? { display: "none" } : {}));
  if (state === "speaking") face.push(group("speech", paint(speechBars())));
  if (state === "thinking") face.push(group("think", paint(thinkDots())));
  face.push(...acc("face"));

  const bot: BotNode[] = [
    group("ears", paint((EARS[parts.ears] ?? EARS.none)(head.side, head.top))),
    group("back", acc("back")),
    group("antenna", paint((ANTENNAE[parts.antenna] ?? ANTENNAE.none)(head.top))),
    group("head", [...paint(head.shapes), ...acc("head")]),
    group("face", face),
  ];
  if (state === "listening") bot.push(group("waves", paint(listenWaves(head.side))));

  const out: BotNode[] = [];
  if (background) {
    const rx = options.shape === "circle" ? 50 : 24;
    out.push({ tag: "rect", id: "tile", attrs: { width: 100, height: 100, rx, fill: roles.tile.fill } });
  }
  out.push(group("tilt", bot));
  return out;
}

/* ------------------------------------------------------------------------------------------ */
/* Files                                                                                      */
/* ------------------------------------------------------------------------------------------ */

export const VIEW_BOX = "0 0 100 100";

const esc = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function nodeToSvg(node: BotNode, indent: string): string {
  const attrs = Object.entries(node.attrs)
    .map(([k, v]) => ` ${k}="${esc(String(v))}"`)
    .join("");
  if (!node.children) return `${indent}<${node.tag}${attrs}/>`;
  if (node.children.length === 0) return `${indent}<${node.tag}${attrs}/>`;
  return `${indent}<${node.tag}${attrs}>\n${node.children.map((ch) => nodeToSvg(ch, indent + "  ")).join("\n")}\n${indent}</${node.tag}>`;
}

/** Drops empty groups and hidden ones: what a file needs. */
function prune(nodes: BotNode[]): BotNode[] {
  return nodes.flatMap((node) => {
    if (node.tag !== "g") return [node];
    if (node.attrs.display === "none") return [];
    const children = prune(node.children ?? []);
    if (children.length === 0) return [];
    // Ids only matter to the live component.
    return [{ ...node, id: undefined, children }];
  });
}

export type FileOptions = Omit<DrawOptions, "state"> & { title?: string; size?: number };

/** A standalone SVG file of the bot at rest, in hex colours: what « Copier le SVG » gives. */
export function botSvg(parts: BotParts, colors: BotColors, options: FileOptions = {}): string {
  const size = options.size ?? 256;
  const title = options.title ?? "Bot";
  const body = prune(drawBot(parts, colors, hexMix, options));
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEW_BOX}" width="${size}" height="${size}" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${esc(title)}">`,
    `  <title>${esc(title)}</title>`,
    ...body.map((node) => nodeToSvg(node, "  ")),
    "</svg>",
  ].join("\n");
}

/** The theme's colours as CSS variables, with fallbacks for projects without Dahomey's tokens. */
export const TONE_CSS: Record<BotTone, string> = {
  primary: "var(--primary)",
  "brand-2": "var(--brand-2, var(--primary))",
  "brand-3": "var(--brand-3, var(--primary))",
  ink: "var(--foreground)",
};

export function themeColors(parts: Pick<BotParts, "tone" | "accent">, custom: { color?: string; accent?: string } = {}): BotColors {
  return {
    body: custom.color ?? TONE_CSS[parts.tone] ?? TONE_CSS.primary,
    accent: custom.accent ?? TONE_CSS[parts.accent] ?? TONE_CSS.primary,
    paper: "var(--background)",
    ink: "var(--foreground)",
  };
}

const REACT_ATTRS: Record<string, string> = {
  "stroke-width": "strokeWidth",
  "stroke-linecap": "strokeLinecap",
  "stroke-linejoin": "strokeLinejoin",
};

/** An attribute name as React spells it. */
export const reactAttr = (name: string) => REACT_ATTRS[name] ?? name;

function nodeToJsx(node: BotNode, indent: string): string {
  const attrs = Object.entries(node.attrs)
    .map(([k, v]) => ` ${reactAttr(k)}=${typeof v === "number" ? `{${v}}` : `"${esc(v)}"`}`)
    .join("");
  if (!node.children?.length) return `${indent}<${node.tag}${attrs} />`;
  return `${indent}<${node.tag}${attrs}>\n${node.children.map((ch) => nodeToJsx(ch, indent + "  ")).join("\n")}\n${indent}</${node.tag}>`;
}

/**
 * A standalone React component drawing the bot at rest, in the theme's colours (CSS
 * variables), or in `custom` colours: what « Copier React » gives.
 */
export function botReact(
  parts: BotParts,
  options: Omit<FileOptions, "size"> & { name?: string; color?: string; accent?: string } = {},
): string {
  const name = options.name ?? "Bot";
  const title = options.title ?? "Bot";
  const body = prune(drawBot(parts, themeColors(parts, options), cssMix, options));
  return [
    'import type { SVGProps } from "react";',
    "",
    `export function ${name}(props: SVGProps<SVGSVGElement>) {`,
    "  return (",
    `    <svg viewBox="${VIEW_BOX}" width={64} height={64} strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="${esc(title)}" {...props}>`,
    ...body.map((node) => nodeToJsx(node, "      ")),
    "    </svg>",
    "  );",
    "}",
  ].join("\n");
}
