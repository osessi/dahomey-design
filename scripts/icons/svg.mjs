/*
 * Normalisation of icon SVG bodies to the Dahomey format: every shape becomes a
 * path in absolute commands on a 24×24 grid, painted with fill or stroke, with
 * flags for the duotone layer and the closed outer shapes. Pure functions.
 */

export const NODE_FILL = 1;
export const NODE_STROKE = 2;
export const NODE_SECONDARY = 4;
export const NODE_EVENODD = 8;
export const NODE_BODY = 16;

export class UnsupportedSvg extends Error {}

const SHAPES = new Set(["path", "circle", "ellipse", "rect", "line", "polyline", "polygon"]);
const IGNORED = new Set(["title", "desc"]);
const INHERITED = ["fill", "stroke", "fill-rule", "clip-rule", "opacity", "fill-opacity", "stroke-opacity"];

/** Parses the attributes of one tag. */
function parseAttrs(source) {
  const attrs = {};
  for (const m of source.matchAll(/([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*("([^"]*)"|'([^']*)')/g)) {
    attrs[m[1]] = m[3] ?? m[4];
  }
  return attrs;
}

/**
 * The shapes of an SVG body with their inherited paint attributes. Throws
 * UnsupportedSvg on transforms, masks, clip paths, references and text.
 */
export function parseBody(body) {
  const shapes = [];
  const stack = [{}];
  for (const m of body.matchAll(/<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>/g)) {
    const [, closing, tag, rest, selfClosing] = m;
    if (closing) {
      if (tag === "g") stack.pop();
      continue;
    }
    if (IGNORED.has(tag)) continue;
    const attrs = parseAttrs(rest);
    if (attrs.transform || attrs.mask || attrs["clip-path"] || attrs.style || attrs.filter) {
      throw new UnsupportedSvg(`unsupported attribute on <${tag}>`);
    }
    const inherited = { ...stack.at(-1) };
    for (const key of INHERITED) if (attrs[key] !== undefined) inherited[key] = attrs[key];
    if (tag === "g") {
      if (!selfClosing) stack.push(inherited);
      continue;
    }
    if (!SHAPES.has(tag)) throw new UnsupportedSvg(`unsupported element <${tag}>`);
    shapes.push({ tag, attrs: { ...attrs, ...inherited } });
  }
  return shapes;
}

const num = (value, fallback = 0) => {
  const n = Number.parseFloat(value);
  return Number.isFinite(n) ? n : fallback;
};

/** A basic shape as path data. */
export function shapeToPath(tag, a) {
  switch (tag) {
    case "path":
      return a.d ?? "";
    case "circle":
    case "ellipse": {
      const cx = num(a.cx);
      const cy = num(a.cy);
      const rx = tag === "circle" ? num(a.r) : num(a.rx);
      const ry = tag === "circle" ? num(a.r) : num(a.ry);
      return `M${cx - rx} ${cy}A${rx} ${ry} 0 1 0 ${cx + rx} ${cy}A${rx} ${ry} 0 1 0 ${cx - rx} ${cy}Z`;
    }
    case "rect": {
      const x = num(a.x);
      const y = num(a.y);
      const w = num(a.width);
      const h = num(a.height);
      let rx = a.rx !== undefined ? num(a.rx) : a.ry !== undefined ? num(a.ry) : 0;
      let ry = a.ry !== undefined ? num(a.ry) : rx;
      rx = Math.min(rx, w / 2);
      ry = Math.min(ry, h / 2);
      if (!rx || !ry) return `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
      return (
        `M${x + rx} ${y}H${x + w - rx}A${rx} ${ry} 0 0 1 ${x + w} ${y + ry}V${y + h - ry}` +
        `A${rx} ${ry} 0 0 1 ${x + w - rx} ${y + h}H${x + rx}A${rx} ${ry} 0 0 1 ${x} ${y + h - ry}` +
        `V${y + ry}A${rx} ${ry} 0 0 1 ${x + rx} ${y}Z`
      );
    }
    case "line":
      return `M${num(a.x1)} ${num(a.y1)}L${num(a.x2)} ${num(a.y2)}`;
    case "polyline":
    case "polygon": {
      const pts = (a.points ?? "").trim().split(/[\s,]+/).map(Number);
      if (pts.length < 4) return "";
      let d = `M${pts[0]} ${pts[1]}`;
      for (let i = 2; i + 1 < pts.length; i += 2) d += `L${pts[i]} ${pts[i + 1]}`;
      return tag === "polygon" ? `${d}Z` : d;
    }
    default:
      throw new UnsupportedSvg(`unsupported element <${tag}>`);
  }
}

const ARITY = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
const NUMBER = /[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/y;

/** Parses path data into absolute segments `{ c, a }` (commands M L H V C S Q T A Z). */
export function parsePath(d) {
  const segs = [];
  let i = 0;
  const skip = () => {
    while (i < d.length && /[\s,]/.test(d[i])) i++;
  };
  const readNumber = () => {
    skip();
    NUMBER.lastIndex = i;
    const m = NUMBER.exec(d);
    if (!m) throw new UnsupportedSvg(`bad number in path at ${i}: ${d.slice(i, i + 12)}`);
    i = NUMBER.lastIndex;
    return Number(m[0]);
  };
  const readFlag = () => {
    skip();
    const c = d[i];
    if (c !== "0" && c !== "1") throw new UnsupportedSvg(`bad arc flag at ${i}`);
    i++;
    return Number(c);
  };

  let x = 0;
  let y = 0;
  let sx = 0;
  let sy = 0;
  let cmd = "";
  skip();
  while (i < d.length) {
    if (/[a-zA-Z]/.test(d[i])) {
      cmd = d[i++];
    } else if (!cmd) {
      throw new UnsupportedSvg("path data must start with a command");
    } else if (cmd === "M") {
      cmd = "L";
    } else if (cmd === "m") {
      cmd = "l";
    }
    const upper = cmd.toUpperCase();
    if (!(upper in ARITY)) throw new UnsupportedSvg(`unknown path command ${cmd}`);
    const rel = cmd !== upper;
    if (upper === "Z") {
      segs.push({ c: "Z", a: [] });
      x = sx;
      y = sy;
      skip();
      // A command letter must follow Z.
      if (i < d.length && !/[a-zA-Z]/.test(d[i])) throw new UnsupportedSvg("number after Z");
      continue;
    }
    const a = [];
    for (let k = 0; k < ARITY[upper]; k++) a.push(upper === "A" && (k === 3 || k === 4) ? readFlag() : readNumber());
    switch (upper) {
      case "M":
      case "L":
      case "T":
        if (rel) {
          a[0] += x;
          a[1] += y;
        }
        [x, y] = a;
        if (upper === "M") {
          sx = x;
          sy = y;
        }
        break;
      case "H":
        if (rel) a[0] += x;
        x = a[0];
        break;
      case "V":
        if (rel) a[0] += y;
        y = a[0];
        break;
      case "C":
      case "S":
      case "Q":
        if (rel) for (let k = 0; k < a.length; k += 2) (a[k] += x), (a[k + 1] += y);
        x = a.at(-2);
        y = a.at(-1);
        break;
      case "A":
        if (rel) (a[5] += x), (a[6] += y);
        x = a[5];
        y = a[6];
        break;
    }
    segs.push({ c: upper, a });
    skip();
  }
  return segs;
}

/** Scales then translates absolute segments. */
export function transformSegments(segs, scale, tx = 0, ty = 0) {
  return segs.map(({ c, a }) => {
    switch (c) {
      case "H":
        return { c, a: [a[0] * scale + tx] };
      case "V":
        return { c, a: [a[0] * scale + ty] };
      case "A":
        return { c, a: [a[0] * scale, a[1] * scale, a[2], a[3], a[4], a[5] * scale + tx, a[6] * scale + ty] };
      case "Z":
        return { c, a: [] };
      default:
        return { c, a: a.map((v, k) => v * scale + (k % 2 === 0 ? tx : ty)) };
    }
  });
}

/** Splits segments into subpaths, each starting with M. */
export function splitSubpaths(segs) {
  const out = [];
  let current = null;
  let last = [0, 0];
  for (const seg of segs) {
    if (seg.c === "M" || !current) {
      current = seg.c === "M" ? [seg] : [{ c: "M", a: last }, seg];
      out.push(current);
    } else {
      current.push(seg);
    }
    if (seg.c === "Z") {
      last = current[0].a.slice(0, 2);
      current = null;
    } else if (seg.c === "H") last = [seg.a[0], last[1]];
    else if (seg.c === "V") last = [last[0], seg.a[0]];
    else last = seg.a.slice(-2);
  }
  return out;
}

/** Points on an SVG arc, for its bounding box (endpoint to centre conversion). */
function arcPoints(x1, y1, [rx0, ry0, rot, large, sweep, x2, y2]) {
  let rx = Math.abs(rx0);
  let ry = Math.abs(ry0);
  if (!rx || !ry) return [[x2, y2]];
  const phi = (rot * Math.PI) / 180;
  const cos = Math.cos(phi);
  const sin = Math.sin(phi);
  const dx = (x1 - x2) / 2;
  const dy = (y1 - y2) / 2;
  const xp = cos * dx + sin * dy;
  const yp = -sin * dx + cos * dy;
  const lambda = (xp * xp) / (rx * rx) + (yp * yp) / (ry * ry);
  if (lambda > 1) {
    rx *= Math.sqrt(lambda);
    ry *= Math.sqrt(lambda);
  }
  const sign = large === sweep ? -1 : 1;
  const num = rx * rx * ry * ry - rx * rx * yp * yp - ry * ry * xp * xp;
  const den = rx * rx * yp * yp + ry * ry * xp * xp;
  const coef = sign * Math.sqrt(Math.max(0, num / den));
  const cxp = (coef * rx * yp) / ry;
  const cyp = (-coef * ry * xp) / rx;
  const cx = cos * cxp - sin * cyp + (x1 + x2) / 2;
  const cy = sin * cxp + cos * cyp + (y1 + y2) / 2;
  const angle = (ux, uy, vx, vy) => {
    const a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
    return a;
  };
  const t1 = angle(1, 0, (xp - cxp) / rx, (yp - cyp) / ry);
  let dt = angle((xp - cxp) / rx, (yp - cyp) / ry, (-xp - cxp) / rx, (-yp - cyp) / ry);
  if (!sweep && dt > 0) dt -= 2 * Math.PI;
  if (sweep && dt < 0) dt += 2 * Math.PI;
  const pts = [];
  for (let k = 0; k <= 16; k++) {
    const t = t1 + (dt * k) / 16;
    pts.push([cx + rx * Math.cos(t) * cos - ry * Math.sin(t) * sin, cy + rx * Math.cos(t) * sin + ry * Math.sin(t) * cos]);
  }
  return pts;
}

/** Approximate bounding box of absolute segments (control points included). */
export function bbox(segs) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const add = (x, y) => {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  };
  let x = 0;
  let y = 0;
  let sx = 0;
  let sy = 0;
  for (const { c, a } of segs) {
    if (c === "Z") {
      x = sx;
      y = sy;
      continue;
    }
    if (c === "H") x = a[0];
    else if (c === "V") y = a[0];
    else if (c === "A") {
      for (const [px, py] of arcPoints(x, y, a)) add(px, py);
      x = a[5];
      y = a[6];
    } else {
      for (let k = 0; k < a.length; k += 2) add(a[k], a[k + 1]);
      x = a.at(-2);
      y = a.at(-1);
    }
    if (c === "M") {
      sx = x;
      sy = y;
    }
    add(x, y);
  }
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
}

/** True when a subpath ends where it starts (or with Z). */
export function isClosed(sub) {
  if (sub.at(-1)?.c === "Z") return true;
  const [sx, sy] = sub[0].a;
  let x = sx;
  let y = sy;
  for (const { c, a } of sub) {
    if (c === "H") x = a[0];
    else if (c === "V") y = a[0];
    else if (c !== "Z") {
      x = a.at(-2);
      y = a.at(-1);
    }
  }
  return sub.length > 2 && Math.abs(x - sx) < 0.05 && Math.abs(y - sy) < 0.05;
}

/** A number with at most 3 decimals and no leading zero. */
export function fmt(n) {
  let s = String(Math.round(n * 1000) / 1000);
  if (s === "-0") s = "0";
  return s.replace(/^(-?)0\./, "$1.");
}

/** Absolute segments as compact path data. */
export function serializePath(segs) {
  let out = "";
  for (const { c, a } of segs) {
    out += c;
    a.forEach((v, k) => {
      const s = fmt(v);
      if (k > 0 && !s.startsWith("-")) out += " ";
      out += s;
    });
  }
  return out;
}

const none = (v) => v === undefined || v === "none" || v === "transparent";
const faint = (v) => v !== undefined && Number.parseFloat(v) < 0.99;

/**
 * Normalises an SVG body drawn on a `width`×`height` grid to 24×24 nodes.
 * Stroked paths are split into subpaths; closed outer subpaths get NODE_BODY.
 * Returns `{ nodes: [{ d, flags }], stroked }`.
 */
export function normalizeBody(body, width = 24, height = 24) {
  const scale = 24 / Math.max(width, height);
  const tx = (24 - width * scale) / 2;
  const ty = (24 - height * scale) / 2;
  const nodes = [];
  for (const { tag, attrs } of parseBody(body)) {
    const d = shapeToPath(tag, attrs);
    if (!d.trim()) continue;
    // SVG paints shapes without a fill attribute in black: filled.
    const fill = attrs.fill === undefined ? true : !none(attrs.fill);
    const stroke = !none(attrs.stroke);
    if (!fill && !stroke) continue;
    let flags = (fill ? NODE_FILL : 0) | (stroke ? NODE_STROKE : 0);
    if (faint(attrs.opacity) || (fill && faint(attrs["fill-opacity"])) || (stroke && faint(attrs["stroke-opacity"]))) {
      flags |= NODE_SECONDARY;
    }
    if (fill && (attrs["fill-rule"] === "evenodd" || attrs["clip-rule"] === "evenodd")) flags |= NODE_EVENODD;
    const segs = transformSegments(parsePath(d), scale, tx, ty);
    if (flags & NODE_FILL) {
      nodes.push({ d: serializePath(segs), flags, segs });
    } else {
      // A stroke is the same drawn per subpath: split, so outer shapes can be told apart.
      for (const sub of splitSubpaths(segs)) {
        if (sub.length < 2) continue;
        nodes.push({ d: serializePath(sub), flags, segs: sub });
      }
    }
  }
  markBodies(nodes);
  return { nodes: nodes.map(({ d, flags }) => ({ d, flags })), stroked: nodes.some((n) => n.flags & NODE_STROKE) };
}

/** Flags the closed, stroked subpaths that no other closed subpath contains. */
export function markBodies(nodes) {
  const candidates = [];
  for (const n of nodes) {
    if (n.flags !== NODE_STROKE || !isClosed(n.segs)) continue;
    const box = bbox(n.segs);
    if (box.w >= 3 && box.h >= 3 && box.w * box.h >= 16) candidates.push({ n, box });
  }
  const inside = (a, b) =>
    a !== b && a.x >= b.x - 0.5 && a.y >= b.y - 0.5 && a.x + a.w <= b.x + b.w + 0.5 && a.y + a.h <= b.y + b.h + 0.5;
  for (const c of candidates) {
    const area = c.box.w * c.box.h;
    if (!candidates.some((o) => o !== c && o.box.w * o.box.h > area && inside(c.box, o.box))) c.n.flags |= NODE_BODY;
  }
  return nodes;
}

/** Compact encoding: a bare path when the flags are the list's default. */
export function encodeNodes(nodes, fallback) {
  return nodes.map(({ d, flags }) => (flags === fallback ? d : [d, flags]));
}
