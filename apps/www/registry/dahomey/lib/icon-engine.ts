/*
 * Dahomey icon engine. Draws normalised icon data (a 24×24 grid) in any style:
 * stroke weight, round or sharp corners, solid, dashed or dotted lines, outline,
 * filled or duotone, a theme colour or a gradient. Pure functions without React,
 * so the same tree renders as an SVG string or as React elements, and a new style
 * applies to every icon at once.
 */

/** A path in absolute commands, or a path with its flags (see NODE_*). */
export type IconNode = string | readonly [d: string, flags: number];

export type IconData = {
  /** "f": a set drawn with filled shapes (Phosphor). Default: stroked lines. */
  k?: "f";
  /** The regular drawing. */
  b: readonly IconNode[];
  /** The set's own filled drawing, when it has one. Nodes default to filled. */
  f?: readonly IconNode[];
  /** The set's own duotone drawing; the secondary layer carries NODE_SECONDARY. */
  d?: readonly IconNode[];
  /** Native light and bold weights of filled sets (b is the regular weight). */
  w?: readonly [light: readonly IconNode[], bold: readonly IconNode[]];
};

/** Painted with fill. */
export const NODE_FILL = 1;
/** Painted with stroke. */
export const NODE_STROKE = 2;
/** Secondary layer of a duotone drawing. */
export const NODE_SECONDARY = 4;
/** fill-rule="evenodd". */
export const NODE_EVENODD = 8;
/** A closed outer shape: filled by the synthetic "filled" and "duotone" styles. */
export const NODE_BODY = 16;

export type IconVariant = "outline" | "filled" | "duotone";
export type IconCorners = "round" | "sharp";
export type IconLine = "solid" | "dashed" | "dotted";
export type IconColorToken = "currentColor" | "foreground" | "primary" | "brand-2" | "brand-3";
/** A theme token or a `#rrggbb` colour. */
export type IconColor = IconColorToken | (string & {});

export type IconStyle = {
  variant: IconVariant;
  /** Stroke width on the 24 grid, 1 to 2.5. */
  weight: number;
  corners: IconCorners;
  line: IconLine;
  /** Rendered width and height, in CSS pixels. */
  size: number;
  /** Colour of the strokes (and of the main shapes). */
  color: IconColor;
  /** Colour of the duotone layer (the tinted fill under the shapes). */
  secondaryColor: IconColor;
  /** Paint with a gradient from --primary to --brand-2. */
  gradient: boolean;
};

export const DEFAULT_ICON_STYLE: IconStyle = {
  variant: "outline",
  weight: 2,
  corners: "round",
  line: "solid",
  size: 24,
  color: "currentColor",
  secondaryColor: "brand-2",
  gradient: false,
};

export const WEIGHT_MIN = 1;
export const WEIGHT_MAX = 2.5;

/** Theme colours used as fallbacks, so an exported SVG keeps its colours outside the site. */
export type IconColors = { foreground: string; primary: string; brand2: string; brand3: string };

/** The default Latérite theme. */
export const FALLBACK_COLORS: IconColors = {
  foreground: "#171714",
  primary: "#c4521a",
  brand2: "#6f60e6",
  brand3: "#3d9a8b",
};

export type SvgNode = { tag: string; attrs: Record<string, string>; children?: SvgNode[]; text?: string };

export type IconRenderOptions = {
  /** Prefix of the ids of gradients and masks; unique per icon on the page. */
  id?: string;
  /** Fallback values of the theme tokens. */
  colors?: Partial<IconColors>;
  /** Accessible name; without it the icon is decorative (aria-hidden). */
  title?: string;
};

const HEX = /^#[0-9a-f]{6}$/i;
const TOKENS: readonly string[] = ["currentColor", "foreground", "primary", "brand-2", "brand-3"];
const round = (n: number) => String(Math.round(n * 100) / 100);
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

const isIconColor = (value: unknown): value is IconColor =>
  typeof value === "string" && (TOKENS.includes(value) || HEX.test(value));

/** Fills in defaults and keeps every value in its range. */
export function resolveIconStyle(style: Partial<IconStyle> = {}): IconStyle {
  const s = { ...DEFAULT_ICON_STYLE, ...style };
  const pick = <T extends string>(value: unknown, allowed: readonly T[], fallback: T): T =>
    allowed.includes(value as T) ? (value as T) : fallback;
  return {
    variant: pick(s.variant, ["outline", "filled", "duotone"], DEFAULT_ICON_STYLE.variant),
    corners: pick(s.corners, ["round", "sharp"], DEFAULT_ICON_STYLE.corners),
    line: pick(s.line, ["solid", "dashed", "dotted"], DEFAULT_ICON_STYLE.line),
    color: isIconColor(s.color) ? s.color : DEFAULT_ICON_STYLE.color,
    secondaryColor: isIconColor(s.secondaryColor) ? s.secondaryColor : DEFAULT_ICON_STYLE.secondaryColor,
    gradient: s.gradient === true,
    weight: clamp(Number.isFinite(s.weight) ? s.weight : DEFAULT_ICON_STYLE.weight, WEIGHT_MIN, WEIGHT_MAX),
    size: clamp(Number.isFinite(s.size) ? s.size : DEFAULT_ICON_STYLE.size, 8, 1024),
  };
}

/** CSS value of a colour: a theme variable with its fallback, or the hex colour itself. */
export function iconColorValue(color: IconColor, colors: Partial<IconColors> = {}): string {
  // Fallbacks end up in CSS and in copied code: anything but #rrggbb is dropped.
  const c = { ...FALLBACK_COLORS };
  for (const key of Object.keys(c) as (keyof IconColors)[]) {
    const value = colors[key];
    if (typeof value === "string" && HEX.test(value)) c[key] = value.toLowerCase();
  }
  switch (color) {
    case "currentColor":
      return "currentColor";
    case "foreground":
      return `var(--foreground, ${c.foreground})`;
    case "primary":
      return `var(--primary, ${c.primary})`;
    case "brand-2":
      return `var(--brand-2, ${c.brand2})`;
    case "brand-3":
      return `var(--brand-3, ${c.brand3})`;
    default:
      return HEX.test(color) ? color.toLowerCase() : "currentColor";
  }
}

type Node = { d: string; flags: number };

function nodes(list: readonly IconNode[], fallback: number): Node[] {
  return list.map((n) => (typeof n === "string" ? { d: n, flags: fallback } : { d: n[0], flags: n[1] }));
}

/** The regular drawing at the requested weight (filled sets ship light, regular and bold). */
function baseNodes(data: IconData, weight: number): Node[] {
  const fallback = data.k === "f" ? NODE_FILL : NODE_STROKE;
  if (data.k === "f" && data.w) {
    if (weight < 1.3) return nodes(data.w[0], fallback);
    if (weight >= 1.85) return nodes(data.w[1], fallback);
  }
  return nodes(data.b, fallback);
}

/** Which styles an icon follows: filled sets ignore line, corners and (partly) weight. */
export function iconCapabilities(data: IconData) {
  const stroked = data.k !== "f";
  return {
    weight: stroked || Boolean(data.w),
    corners: stroked,
    line: stroked,
    nativeFill: Boolean(data.f),
    nativeDuotone: Boolean(data.d),
  };
}

const has = (n: Node, flag: number) => (n.flags & flag) !== 0;

type Seg = { c: string; a: number[] };
type Pt = [number, number];

const PATH_TOKEN = /([MLHVCSQTAZmlhvcsqtaz])|([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)/g;
const ARITY: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };

/** Absolute path data as segments, or null when it uses relative commands (left as drawn). */
function parseAbsolute(d: string): Seg[] | null {
  const segs: Seg[] = [];
  let cmd = "";
  let args: number[] = [];
  const flush = () => {
    if (!cmd) return true;
    const n = ARITY[cmd];
    if (n === 0) {
      segs.push({ c: cmd, a: [] });
      return args.length === 0;
    }
    if (args.length === 0 || args.length % n !== 0) return false;
    for (let k = 0; k < args.length; k += n) segs.push({ c: k > 0 && cmd === "M" ? "L" : cmd, a: args.slice(k, k + n) });
    return true;
  };
  for (const m of d.matchAll(PATH_TOKEN)) {
    if (m[1]) {
      if (!flush()) return null;
      cmd = m[1];
      if (cmd !== cmd.toUpperCase()) return null;
      args = [];
    } else if (cmd) {
      args.push(Number(m[2]));
    } else {
      return null;
    }
  }
  return flush() ? segs : null;
}

/** The longest fillet sharpened, on the 24 grid: a rounded corner, not a curve of the drawing. */
const FILLET_MAX = 3.6;

/**
 * Sharp corners: a small curve (arc or Bézier) between two straight lines is a
 * rounded corner; it becomes the corner where the two lines meet. Curves of the
 * drawing itself (circles, waves, anything not between two lines) stay.
 */
export function sharpenCorners(d: string): string {
  const segs = parseAbsolute(d);
  if (!segs || !segs.some((s) => s.c === "A" || s.c === "C" || s.c === "Q")) return d;

  // Start and end point of each segment.
  const from: Pt[] = [];
  const to: Pt[] = [];
  let cur: Pt = [0, 0];
  let start: Pt = [0, 0];
  for (const s of segs) {
    from.push(cur);
    if (s.c === "Z") cur = start;
    else if (s.c === "H") cur = [s.a[0], cur[1]];
    else if (s.c === "V") cur = [cur[0], s.a[0]];
    else cur = [s.a[s.a.length - 2], s.a[s.a.length - 1]];
    if (s.c === "M") start = cur;
    to.push(cur);
  }
  const straight = (i: number) => {
    const c = segs[i]?.c;
    if (c !== "L" && c !== "H" && c !== "V" && c !== "Z") return false;
    return Math.hypot(to[i][0] - from[i][0], to[i][1] - from[i][1]) > 1e-6;
  };
  // The straight segment before and after segment i, closing around Z.
  const neighbour = (i: number, step: 1 | -1): number => {
    let j = i + step;
    if (step === 1 && segs[j]?.c === "Z" && !straight(j)) {
      // A zero-length Z: the closed path goes on with its first segment.
      let m = i;
      while (m > 0 && segs[m].c !== "M") m--;
      j = m + 1;
    }
    if (step === -1 && segs[j]?.c === "M") {
      // A closed path's first curve follows its last line.
      let z = i;
      while (z < segs.length && segs[z].c !== "Z" && !(z > i && segs[z].c === "M")) z++;
      if (segs[z]?.c !== "Z") return -1;
      j = straight(z) ? z : z - 1;
    }
    return straight(j) ? j : -1;
  };

  let changed = false;
  const out: Seg[] = [];
  segs.forEach((s, i) => {
    if (s.c !== "A" && s.c !== "C" && s.c !== "Q") return void out.push(s);
    const p = neighbour(i, -1);
    const n = neighbour(i, 1);
    const [x0, y0] = from[i];
    const [x1, y1] = to[i];
    if (p < 0 || n < 0 || Math.hypot(x1 - x0, y1 - y0) > FILLET_MAX * 1.5) return void out.push(s);
    // The two lines' directions, and where they cross.
    const u: Pt = [to[p][0] - from[p][0], to[p][1] - from[p][1]];
    const v: Pt = [to[n][0] - from[n][0], to[n][1] - from[n][1]];
    const cross = u[0] * v[1] - u[1] * v[0];
    const lu = Math.hypot(u[0], u[1]);
    const lv = Math.hypot(v[0], v[1]);
    // Nearly parallel lines (a U-turn or a straight run): no corner to make.
    if (Math.abs(cross) / (lu * lv) < 0.34) return void out.push(s);
    const t = ((x1 - x0) * v[1] - (y1 - y0) * v[0]) / cross;
    const corner: Pt = [x0 + u[0] * t, y0 + u[1] * t];
    const a = Math.hypot(corner[0] - x0, corner[1] - y0);
    const b = Math.hypot(x1 - corner[0], y1 - corner[1]);
    // The corner lies ahead of the first line and behind the second, close to both ends.
    const ahead = (corner[0] - x0) * u[0] + (corner[1] - y0) * u[1] >= -1e-6;
    const behind = (x1 - corner[0]) * v[0] + (y1 - corner[1]) * v[1] >= -1e-6;
    if (!ahead || !behind || a > FILLET_MAX || b > FILLET_MAX) return void out.push(s);
    changed = true;
    out.push({ c: "L", a: corner }, { c: "L", a: [x1, y1] });
  });
  if (!changed) return d;
  return out.map((s) => s.c + s.a.map((v) => round(v)).join(" ")).join("");
}

function shape(n: Node, paint: string, extra: Record<string, string> = {}): SvgNode {
  const attrs: Record<string, string> = { d: n.d };
  if (has(n, NODE_FILL)) attrs.fill = paint;
  if (has(n, NODE_STROKE)) attrs.stroke = paint;
  if (has(n, NODE_EVENODD)) attrs["fill-rule"] = "evenodd";
  return { tag: "path", attrs: { ...attrs, ...extra } };
}

/** The node painted in black, for a mask. */
function ink(n: Node, solid = false): SvgNode {
  const attrs: Record<string, string> = { d: n.d, fill: has(n, NODE_FILL) || solid ? "#000" : "none" };
  if (has(n, NODE_STROKE)) attrs.stroke = "#000";
  if (has(n, NODE_EVENODD)) attrs["fill-rule"] = "evenodd";
  return { tag: "path", attrs };
}

function secondaryLayer(list: Node[], color: string, paint = "currentColor"): SvgNode[] {
  if (list.length === 0) return [];
  const filled = list.every((n) => has(n, NODE_FILL) && !has(n, NODE_STROKE));
  return [
    {
      tag: "g",
      attrs: { style: `color:${color}`, opacity: filled ? "0.32" : "0.55" },
      children: list.map((n) => shape(n, paint)),
    },
  ];
}

/**
 * The SVG tree of an icon in a style. `id` must be unique on the page when the
 * style uses a gradient or the synthetic filled style (they reference defs).
 */
export function buildIconTree(data: IconData, style: Partial<IconStyle> = {}, options: IconRenderOptions = {}): SvgNode {
  const s = resolveIconStyle(style);
  const id = (options.id ?? "dh-icon").replace(/[^a-zA-Z0-9_-]/g, "") || "dh-icon";
  const colors = options.colors ?? {};
  const secondary = iconColorValue(s.secondaryColor, colors);
  const paint = s.gradient ? `url(#${id}-g)` : "currentColor";
  const defs: SvgNode[] = [];
  const body: SvgNode[] = [];

  const sharp = s.corners === "sharp";
  const root: Record<string, string> = {
    xmlns: "http://www.w3.org/2000/svg",
    width: round(s.size),
    height: round(s.size),
    viewBox: "0 0 24 24",
    fill: "none",
    "stroke-width": round(s.weight),
    "stroke-linecap": sharp ? "square" : "round",
    "stroke-linejoin": sharp ? "miter" : "round",
  };
  if (sharp) root["stroke-miterlimit"] = "4";
  if (s.line === "dashed") root["stroke-dasharray"] = `${round(s.weight * 2)} ${round(s.weight * 1.75)}`;
  if (s.line === "dotted") root["stroke-dasharray"] = `0 ${round(s.weight * 2)}`;
  if (s.color !== "currentColor" && !s.gradient) root.style = `color:${iconColorValue(s.color, colors)}`;
  if (options.title) {
    root.role = "img";
    root["aria-label"] = options.title;
  } else {
    root["aria-hidden"] = "true";
  }

  if (s.gradient) {
    defs.push({
      tag: "linearGradient",
      attrs: { id: `${id}-g`, x1: "2", y1: "2", x2: "22", y2: "22", gradientUnits: "userSpaceOnUse" },
      children: [
        { tag: "stop", attrs: { offset: "0", style: `stop-color:${iconColorValue("primary", colors)}` } },
        { tag: "stop", attrs: { offset: "1", style: `stop-color:${iconColorValue("brand-2", colors)}` } },
      ],
    });
  }

  const draw = (list: Node[]) => list.map((n) => shape(n, paint));
  // Sharp corners also square the rounded corners of stroked drawings.
  const corners = (list: Node[]) =>
    sharp && data.k !== "f" ? list.map((n) => (has(n, NODE_STROKE) ? { ...n, d: sharpenCorners(n.d) } : n)) : list;

  if (s.variant === "filled" && data.f) {
    body.push(...draw(nodes(data.f, NODE_FILL)));
  } else if (s.variant === "duotone" && data.d) {
    const all = corners(nodes(data.d, data.k === "f" ? NODE_FILL : NODE_STROKE));
    body.push(...secondaryLayer(all.filter((n) => has(n, NODE_SECONDARY)), secondary));
    body.push(...draw(all.filter((n) => !has(n, NODE_SECONDARY))));
  } else {
    const base = corners(baseNodes(data, s.weight));
    const bodies = base.filter((n) => has(n, NODE_BODY));
    const details = base.filter((n) => !has(n, NODE_BODY));

    if (s.variant === "filled" && data.k !== "f" && bodies.length > 0) {
      // Bodies are filled; the details inside them are cut out of the fill, the
      // details outside are drawn as usual.
      const box = { x: "-2", y: "-2", width: "28", height: "28" };
      const white = { tag: "rect", attrs: { ...box, fill: "#fff" } };
      defs.push(
        { tag: "mask", attrs: { id: `${id}-k`, maskUnits: "userSpaceOnUse", ...box }, children: [white, ...details.map((n) => ink(n))] },
        { tag: "mask", attrs: { id: `${id}-o`, maskUnits: "userSpaceOnUse", ...box }, children: [white, ...bodies.map((n) => ink(n, true))] },
      );
      body.push({ tag: "g", attrs: { mask: `url(#${id}-k)` }, children: bodies.map((n) => shape(n, paint, { fill: paint })) });
      if (details.length) body.push({ tag: "g", attrs: { mask: `url(#${id}-o)` }, children: draw(details) });
    } else if (s.variant === "duotone" && data.k !== "f") {
      if (bodies.length > 0) {
        // A tinted fill under the outer shapes.
        const under = bodies.map((n) => ({ d: n.d, flags: NODE_FILL | (n.flags & NODE_EVENODD) }));
        body.push(...secondaryLayer(under, secondary));
        body.push(...draw(base));
      } else if (base.length > 1) {
        // Only open lines: the first one stays primary, the others go to the second colour.
        body.push(...secondaryLayer(base.slice(1), secondary));
        body.push(...draw(base.slice(0, 1)));
      } else {
        body.push(...draw(base));
      }
    } else {
      body.push(...draw(base));
    }
  }

  const children: SvgNode[] = [];
  if (options.title) children.push({ tag: "title", attrs: {}, text: options.title });
  if (defs.length) children.push({ tag: "defs", attrs: {}, children: defs });
  children.push(...body);
  return { tag: "svg", attrs: root, children };
}

const escape = (value: string) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** Serialises a tree as SVG markup. */
export function svgToString(node: SvgNode): string {
  const attrs = Object.entries(node.attrs)
    .map(([k, v]) => ` ${k}="${escape(v)}"`)
    .join("");
  if (node.text !== undefined) return `<${node.tag}${attrs}>${escape(node.text)}</${node.tag}>`;
  if (!node.children?.length) return `<${node.tag}${attrs}/>`;
  return `<${node.tag}${attrs}>${node.children.map(svgToString).join("")}</${node.tag}>`;
}

/** An icon as SVG markup, in a style. */
export function renderIconSvg(data: IconData, style: Partial<IconStyle> = {}, options: IconRenderOptions = {}): string {
  return svgToString(buildIconTree(data, style, options));
}
