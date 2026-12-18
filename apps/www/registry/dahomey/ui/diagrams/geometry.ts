/*
 * Diagram geometry: diagrams are data (nodes on a grid, edges between them), laid out here
 * into pixels and SVG paths. Pure functions, no DOM: the <Diagram> component draws the result.
 */

export type NodeKind = "box" | "pill" | "circle" | "icon";
export type EdgeKind = "straight" | "orthogonal" | "curved";
export type Side = "top" | "right" | "bottom" | "left";
/** Theme colour of a node or an edge: --primary, --brand-2, --brand-3 or the text colour. */
export type Tone = "primary" | "brand-2" | "brand-3" | "ink";
export type Layout = "wide" | "tall";
export type Point = [number, number];

export type DiagramNode = {
  id: string;
  label: string;
  /** Second line, in monospace (a box only). */
  sub?: string;
  kind?: NodeKind;
  /** Grid position [column, row]: the centre of that cell. Fractions are allowed. */
  at: Point;
  /** Position in the tall (narrow screen) layout. Defaults to `at` transposed. */
  atTall?: Point;
  /** Name of an icon in the `icons` map given to <Diagram>. */
  icon?: string;
  /** Size in pixels; each kind has a default. */
  w?: number;
  h?: number;
  tone?: Tone;
  /** A number that counts up when the node runs, shown as its second line. */
  count?: Counter;
};

/** A counter: counts from `from` (default 0) to `to`, formatted in French (« 12 400 »). */
export type Counter = { to: number; from?: number; decimals?: number; prefix?: string; suffix?: string };

/** One step of the scenario: the nodes that run together, and what happens, in words. */
export type ScenarioStep = { nodes: string[]; caption?: string };

export type DiagramEdge = {
  from: string;
  to: string;
  kind?: EdgeKind;
  label?: string;
  /** Where the edge leaves and enters; chosen from the nodes' positions when left out. */
  fromSide?: Side;
  toSide?: Side;
  /** Sides in the tall layout. Default: `fromSide` / `toSide` transposed (left ↔ top, right ↔ bottom). */
  fromSideTall?: Side;
  toSideTall?: Side;
  /** Dash flow and travelling packets (default true). */
  flow?: boolean;
  /** Packets travelling at once (default 1). */
  packets?: number;
  /** A packet also travels back, and both ends get an arrow. */
  both?: boolean;
  /** Drawn dashed: an optional or a retried path. */
  dashed?: boolean;
  tone?: Tone;
};

export type DiagramGroup = { id: string; label: string; nodes: string[] };
export type DiagramLabel = { text: string; at: Point; atTall?: Point; align?: "start" | "middle" | "end" };

export type DiagramData = {
  /** Accessible name. */
  title: string;
  /** One-sentence summary read by screen readers. */
  summary: string;
  /** The steps, in order, read by screen readers. Defaults to one line per edge. */
  steps?: string[];
  /** Grid size and cell size in pixels [width, height] (default [168, 104]). */
  grid: { cols: number; rows: number; cell?: Point };
  /**
   * On narrow containers: `stack` switches to the tall layout (positions transposed, or
   * `atTall`), `scale` keeps the wide one and scales it down. Default `stack`.
   */
  mobile?: "stack" | "scale";
  /** Cell size of the tall layout (default: the wide cell). */
  tallCell?: Point;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  groups?: DiagramGroup[];
  labels?: DiagramLabel[];
  /** The scenario played step by step. Defaults to the nodes grouped by rank, captioned by `steps`. */
  scenario?: ScenarioStep[];
};

export const DIAGRAM_FAMILIES = ["ia", "architecture", "devops", "donnees", "produit", "integrations", "chronologies"] as const;
export type DiagramFamily = (typeof DIAGRAM_FAMILIES)[number];
export const DIAGRAM_FAMILY_LABELS: Record<DiagramFamily, string> = {
  ia: "IA et agents",
  architecture: "Architecture",
  devops: "DevOps",
  donnees: "Données",
  produit: "Produit et business",
  integrations: "Intégrations",
  chronologies: "Chronologies et feuilles de route",
};

/** A ready-made diagram: its data, the icons its nodes name, and its catalogue entry. */
export type DiagramPreset = {
  slug: string;
  family: DiagramFamily;
  title: string;
  description: string;
  tags: string[];
  icons: Record<string, unknown>;
  data: DiagramData;
};

export const DEFAULT_CELL: Point = [168, 104];
export const CORNER_RADIUS = 8;
const MARGIN = 12;

export const NODE_SIZES: Record<NodeKind, Point> = {
  box: [136, 44],
  pill: [112, 30],
  circle: [64, 64],
  icon: [44, 44],
};

export type PlacedNode = DiagramNode & {
  kind: NodeKind;
  x: number;
  y: number;
  w: number;
  h: number;
};

export type PlacedEdge = DiagramEdge & {
  index: number;
  kind: EdgeKind;
  fromSide: Side;
  toSide: Side;
  start: Point;
  end: Point;
  d: string;
  /** Approximate length in pixels. */
  length: number;
  /** Where the label sits: halfway along the path. */
  mid: Point;
  /** Direction of travel at the end, as a unit vector (for the arrow). */
  endDir: Point;
  startDir: Point;
};

export type PlacedGroup = DiagramGroup & { x: number; y: number; w: number; h: number };
export type PlacedLabel = DiagramLabel & { x: number; y: number };

export type DiagramLayout = {
  layout: Layout;
  viewBox: [number, number, number, number];
  nodes: PlacedNode[];
  edges: PlacedEdge[];
  groups: PlacedGroup[];
  labels: PlacedLabel[];
};

const NORMALS: Record<Side, Point> = { top: [0, -1], right: [1, 0], bottom: [0, 1], left: [-1, 0] };
const TRANSPOSED: Record<Side, Side> = { top: "left", left: "top", bottom: "right", right: "bottom" };
const horizontal = (side: Side) => side === "left" || side === "right";
const round = (n: number) => Math.round(n * 100) / 100;
const fmt = ([x, y]: Point) => `${round(x)} ${round(y)}`;

/** The side seen from the other end, after a transpose (top ↔ left, bottom ↔ right). */
export const transposeSide = (side: Side): Side => TRANSPOSED[side];

/** Size of a node in pixels: its own, or its kind's default (a box with a sub line is taller). */
export function nodeSize(node: Pick<DiagramNode, "kind" | "w" | "h" | "sub" | "count">): Point {
  const kind = node.kind ?? "box";
  const [w, h] = NODE_SIZES[kind];
  return [node.w ?? w, node.h ?? (kind === "box" && (node.sub || node.count) ? 56 : h)];
}

/** Pixel centre of a grid position. */
export function cellCentre(at: Point, cell: Point = DEFAULT_CELL): Point {
  return [(at[0] + 0.5) * cell[0], (at[1] + 0.5) * cell[1]];
}

/**
 * The port of a node on one side: the middle of that side for a box or a pill, the point of
 * the circle facing that way for a circle or an icon.
 */
export function anchor(node: Pick<PlacedNode, "x" | "y" | "w" | "h" | "kind">, side: Side): Point {
  const [nx, ny] = NORMALS[side];
  const round = isRound(node);
  const rx = round ? Math.min(node.w, node.h) / 2 : node.w / 2;
  const ry = round ? Math.min(node.w, node.h) / 2 : node.h / 2;
  return [node.x + nx * rx, node.y + ny * ry];
}

/** The sides an edge leaves and enters by, along the axis the nodes are furthest apart on. */
export function autoSides(a: Pick<PlacedNode, "x" | "y">, b: Pick<PlacedNode, "x" | "y">): [Side, Side] {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? ["right", "left"] : ["left", "right"];
  return dy >= 0 ? ["bottom", "top"] : ["top", "bottom"];
}

/** Drops repeated points and the middle of three aligned points. */
export function simplify(points: Point[]): Point[] {
  const out: Point[] = [];
  for (const p of points) {
    const last = out[out.length - 1];
    if (last && Math.abs(last[0] - p[0]) < 0.01 && Math.abs(last[1] - p[1]) < 0.01) continue;
    if (out.length >= 2) {
      const a = out[out.length - 2];
      const cross = (last[0] - a[0]) * (p[1] - a[1]) - (last[1] - a[1]) * (p[0] - a[0]);
      if (Math.abs(cross) < 0.01) out.pop();
    }
    out.push(p);
  }
  return out;
}

/**
 * The corners of an orthogonal edge from `a` (leaving by `sa`) to `b` (entering by `sb`):
 * one elbow when the sides cross, two (through the middle) when they face each other.
 */
export function orthogonalPoints(a: Point, sa: Side, b: Point, sb: Side): Point[] {
  let points: Point[];
  if (horizontal(sa) && horizontal(sb)) {
    const mx = (a[0] + b[0]) / 2;
    points = [a, [mx, a[1]], [mx, b[1]], b];
  } else if (!horizontal(sa) && !horizontal(sb)) {
    const my = (a[1] + b[1]) / 2;
    points = [a, [a[0], my], [b[0], my], b];
  } else if (horizontal(sa)) {
    points = [a, [b[0], a[1]], b];
  } else {
    points = [a, [a[0], b[1]], b];
  }
  return simplify(points);
}

/** A polyline as a path, its corners rounded with radius `r` (clamped to half of each segment). */
export function roundedPath(points: Point[], r = CORNER_RADIUS): string {
  if (points.length < 2) return "";
  let d = `M ${fmt(points[0])}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [p0, p1, p2] = [points[i - 1], points[i], points[i + 1]];
    const l1 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
    const l2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const k = Math.min(r, l1 / 2, l2 / 2);
    const before: Point = [p1[0] - ((p1[0] - p0[0]) / l1) * k, p1[1] - ((p1[1] - p0[1]) / l1) * k];
    const after: Point = [p1[0] + ((p2[0] - p1[0]) / l2) * k, p1[1] + ((p2[1] - p1[1]) / l2) * k];
    d += ` L ${fmt(before)} Q ${fmt(p1)} ${fmt(after)}`;
  }
  return `${d} L ${fmt(points[points.length - 1])}`;
}

/** The control points of a curved edge: out along each port's normal, by 40% of the distance (24 px at least). */
export function curveControls(a: Point, sa: Side, b: Point, sb: Side): [Point, Point] {
  const k = Math.max(24, Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.4);
  const [ax, ay] = NORMALS[sa];
  const [bx, by] = NORMALS[sb];
  return [
    [a[0] + ax * k, a[1] + ay * k],
    [b[0] + bx * k, b[1] + by * k],
  ];
}

/** Point of a cubic Bézier at t. */
export function bezierAt(p0: Point, c1: Point, c2: Point, p3: Point, t: number): Point {
  const u = 1 - t;
  const f = (i: 0 | 1) => u * u * u * p0[i] + 3 * u * u * t * c1[i] + 3 * u * t * t * c2[i] + t * t * t * p3[i];
  return [f(0), f(1)];
}

/** Length of a polyline. */
export function polylineLength(points: Point[]): number {
  let n = 0;
  for (let i = 1; i < points.length; i++) n += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
  return n;
}

/** The point at a fraction `t` (0…1) of a polyline's length. */
export function pointAlong(points: Point[], t: number): Point {
  const total = polylineLength(points);
  let left = Math.max(0, Math.min(1, t)) * total;
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (left <= l || i === points.length - 1) {
      const k = l ? Math.min(1, left / l) : 0;
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    }
    left -= l;
  }
  return points[0];
}

const isRound = (n: Pick<PlacedNode, "kind">) => n.kind === "circle" || n.kind === "icon";

const unit = (from: Point, to: Point): Point => {
  const l = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
  return [(to[0] - from[0]) / l, (to[1] - from[1]) / l];
};

/**
 * The path of one edge between two placed nodes: its ports, its SVG `d`, its length, its
 * middle (for the label) and its direction at both ends (for the arrows).
 */
export function edgePath(
  from: PlacedNode,
  to: PlacedNode,
  edge: Pick<DiagramEdge, "kind" | "fromSide" | "toSide">,
): Pick<PlacedEdge, "kind" | "fromSide" | "toSide" | "start" | "end" | "d" | "length" | "mid" | "endDir" | "startDir"> {
  const kind = edge.kind ?? "orthogonal";
  const [autoFrom, autoTo] = autoSides(from, to);
  const fromSide = edge.fromSide ?? autoFrom;
  const toSide = edge.toSide ?? autoTo;
  let start = anchor(from, fromSide);
  let end = anchor(to, toSide);

  if (kind === "straight") {
    // A round node without a chosen side lets the edge leave towards the other node's centre.
    const towards = (n: PlacedNode, other: PlacedNode): Point => {
      const [ux, uy] = unit([n.x, n.y], [other.x, other.y]);
      const r = Math.min(n.w, n.h) / 2;
      return [n.x + ux * r, n.y + uy * r];
    };
    if (isRound(from) && !edge.fromSide) start = towards(from, to);
    if (isRound(to) && !edge.toSide) end = towards(to, from);
    const dir = unit(start, end);
    return {
      kind, fromSide, toSide, start, end,
      d: `M ${fmt(start)} L ${fmt(end)}`,
      length: polylineLength([start, end]),
      mid: pointAlong([start, end], 0.5),
      startDir: dir,
      endDir: dir,
    };
  }
  if (kind === "curved") {
    const [c1, c2] = curveControls(start, fromSide, end, toSide);
    const samples = Array.from({ length: 33 }, (_, i) => bezierAt(start, c1, c2, end, i / 32));
    return {
      kind, fromSide, toSide, start, end,
      d: `M ${fmt(start)} C ${fmt(c1)} ${fmt(c2)} ${fmt(end)}`,
      length: polylineLength(samples),
      mid: pointAlong(samples, 0.5),
      startDir: unit(start, c1),
      endDir: unit(c2, end),
    };
  }
  const points = orthogonalPoints(start, fromSide, end, toSide);
  return {
    kind, fromSide, toSide, start, end,
    d: roundedPath(points),
    length: polylineLength(points),
    mid: pointAlong(points, 0.5),
    startDir: unit(points[0], points[1]),
    endDir: unit(points[points.length - 2], points[points.length - 1]),
  };
}

/** Whether the diagram has a tall layout of its own (rather than only scaling down). */
export const stacks = (data: Pick<DiagramData, "mobile">) => (data.mobile ?? "stack") === "stack";

/** The grid of a layout: the wide one, or the tall one (transposed unless `atTall` says otherwise). */
function positionOf(at: Point, atTall: Point | undefined, layout: Layout): Point {
  if (layout === "wide") return at;
  return atTall ?? [at[1], at[0]];
}

/** Lays a diagram out in pixels, in its wide or tall layout. The viewBox fits the content. */
export function layoutDiagram(data: DiagramData, layout: Layout = "wide"): DiagramLayout {
  const cell = layout === "tall" ? (data.tallCell ?? data.grid.cell ?? DEFAULT_CELL) : (data.grid.cell ?? DEFAULT_CELL);
  const nodes: PlacedNode[] = data.nodes.map((n) => {
    const [x, y] = cellCentre(positionOf(n.at, n.atTall, layout), cell);
    const [w, h] = nodeSize(n);
    return { ...n, kind: n.kind ?? "box", x, y, w, h };
  });
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const side = (wide: Side | undefined, tall: Side | undefined) =>
    layout === "wide" ? wide : (tall ?? (wide ? transposeSide(wide) : undefined));

  const edges: PlacedEdge[] = [];
  data.edges.forEach((e, index) => {
    const from = byId.get(e.from);
    const to = byId.get(e.to);
    if (!from || !to || from === to) return;
    const geo = edgePath(from, to, {
      kind: e.kind,
      fromSide: side(e.fromSide, e.fromSideTall),
      toSide: side(e.toSide, e.toSideTall),
    });
    edges.push({ ...e, index, ...geo });
  });

  const groups: PlacedGroup[] = (data.groups ?? []).flatMap((g) => {
    const members = g.nodes.map((id) => byId.get(id)).filter((n): n is PlacedNode => !!n);
    if (!members.length) return [];
    const pad = 14;
    const x0 = Math.min(...members.map((n) => n.x - n.w / 2)) - pad;
    const x1 = Math.max(...members.map((n) => n.x + n.w / 2)) + pad;
    const y0 = Math.min(...members.map((n) => n.y - n.h / 2)) - pad - 16;
    const y1 = Math.max(...members.map((n) => n.y + n.h / 2 + (n.kind === "icon" ? 20 : 0))) + pad;
    return [{ ...g, x: x0, y: y0, w: x1 - x0, h: y1 - y0 }];
  });

  const labels: PlacedLabel[] = (data.labels ?? []).map((l) => {
    const [x, y] = cellCentre(positionOf(l.at, l.atTall, layout), cell);
    return { ...l, x, y };
  });

  // The content's bounds: nodes (icon labels hang below), groups, edges, free labels.
  const xs: number[] = [];
  const ys: number[] = [];
  for (const n of nodes) {
    const labelW = n.kind === "icon" ? Math.max(n.w, n.label.length * 6.6) : n.w;
    xs.push(n.x - labelW / 2, n.x + labelW / 2);
    ys.push(n.y - n.h / 2, n.y + n.h / 2 + (n.kind === "icon" ? 22 : 0));
  }
  for (const g of groups) {
    xs.push(g.x, g.x + g.w);
    ys.push(g.y, g.y + g.h);
  }
  for (const e of edges) {
    xs.push(e.start[0], e.end[0], e.mid[0]);
    ys.push(e.start[1], e.end[1], e.mid[1]);
    if (e.label) {
      const half = (e.label.length * 6) / 2 + 8;
      xs.push(e.mid[0] - half, e.mid[0] + half);
    }
  }
  for (const l of labels) {
    const w = l.text.length * 6.4;
    const align = l.align ?? "middle";
    const left = align === "start" ? l.x : align === "end" ? l.x - w : l.x - w / 2;
    xs.push(left, left + w);
    ys.push(l.y - 10, l.y + 6);
  }
  if (!xs.length) return { layout, viewBox: [0, 0, 1, 1], nodes, edges, groups, labels };
  const x0 = Math.floor(Math.min(...xs) - MARGIN);
  const y0 = Math.floor(Math.min(...ys) - MARGIN);
  const x1 = Math.ceil(Math.max(...xs) + MARGIN);
  const y1 = Math.ceil(Math.max(...ys) + MARGIN);
  return { layout, viewBox: [x0, y0, x1 - x0, y1 - y0], nodes, edges, groups, labels };
}

/**
 * Draw order: each node's distance (in edges) from the nodes nothing points to; a loop that
 * nothing leads into starts from its first node.
 */
export function ranks(data: Pick<DiagramData, "nodes" | "edges">): Map<string, number> {
  const ids = data.nodes.map((n) => n.id);
  const known = new Set(ids);
  const edges = data.edges.filter((e) => e.from !== e.to && known.has(e.from) && known.has(e.to));
  const incoming = new Set(edges.map((e) => e.to));
  const roots = ids.filter((id) => !incoming.has(id));
  const rank = new Map<string, number>();
  const walk = (seeds: string[]) => {
    let frontier = seeds;
    frontier.forEach((id) => rank.set(id, 0));
    for (let r = 1; frontier.length; r++) {
      const next: string[] = [];
      for (const e of edges) {
        if (frontier.includes(e.from) && !rank.has(e.to)) {
          rank.set(e.to, r);
          next.push(e.to);
        }
      }
      frontier = next;
    }
  };
  walk(roots);
  // Loops nothing leads into: start from their first node.
  for (let rest = ids.find((id) => !rank.has(id)); rest; rest = ids.find((id) => !rank.has(id))) walk([rest]);
  return rank;
}

/** The nodes and edges lit when a node is hovered: the node, its edges and the nodes at their other ends. */
export function neighbourhood(data: Pick<DiagramData, "edges">, id: string): { nodes: Set<string>; edges: Set<number> } {
  const nodes = new Set([id]);
  const edges = new Set<number>();
  data.edges.forEach((e, i) => {
    if (e.from === id || e.to === id) {
      edges.add(i);
      nodes.add(e.from);
      nodes.add(e.to);
    }
  });
  return { nodes, edges };
}

/** The steps read by screen readers: the diagram's own, or one line per edge (« A → B : label »). */
export function describeSteps(data: Pick<DiagramData, "steps" | "nodes" | "edges">): string[] {
  if (data.steps?.length) return data.steps;
  const label = new Map(data.nodes.map((n) => [n.id, n.label]));
  return data.edges
    .filter((e) => label.has(e.from) && label.has(e.to))
    .map((e) => `${label.get(e.from)} ${e.both ? "↔" : "→"} ${label.get(e.to)}${e.label ? ` : ${e.label}` : ""}`);
}

/** The CSS colour of a tone, with fallbacks for projects that lack Dahomey's extra tokens. */
export function toneColour(tone: Tone | undefined): string {
  switch (tone ?? "primary") {
    case "brand-2":
      return "var(--brand-2, var(--primary))";
    case "brand-3":
      return "var(--brand-3, var(--primary))";
    case "ink":
      return "var(--foreground)";
    default:
      return "var(--primary)";
  }
}

export type StepState = "pending" | "running" | "done";

/**
 * The scenario played step by step: the diagram's own, or one step per rank (the nodes at
 * the same distance from the sources run together), captioned by `steps` when they match.
 */
export function scenarioOf(data: Pick<DiagramData, "scenario" | "nodes" | "edges" | "steps">): ScenarioStep[] {
  const known = new Set(data.nodes.map((n) => n.id));
  if (data.scenario?.length) {
    return data.scenario.map((s) => ({ ...s, nodes: s.nodes.filter((id) => known.has(id)) })).filter((s) => s.nodes.length);
  }
  const rank = ranks(data);
  const byRank = new Map<number, string[]>();
  for (const n of data.nodes) byRank.set(rank.get(n.id)!, [...(byRank.get(rank.get(n.id)!) ?? []), n.id]);
  const steps = [...byRank.entries()].sort((a, b) => a[0] - b[0]).map(([, nodes]) => nodes);
  const label = new Map(data.nodes.map((n) => [n.id, n.label]));
  const captions = data.steps?.length === steps.length ? data.steps : null;
  return steps.map((nodes, i) => ({ nodes, caption: captions?.[i] ?? nodes.map((id) => label.get(id)).join(", ") }));
}

/** Each node's state at a step: running in it, done before it, pending after. -1: nothing has run. */
export function stepStates(scenario: ScenarioStep[], step: number): Map<string, StepState> {
  const states = new Map<string, StepState>();
  scenario.forEach((s, i) => {
    for (const id of s.nodes) {
      const state: StepState = i < step ? "done" : i === step ? "running" : "pending";
      // A node in several steps takes its latest state that has started.
      if (!states.has(id) || state !== "pending") states.set(id, state);
    }
  });
  return states;
}

/** The edges that carry a step: into its nodes, from nodes already run (or running in the same step). */
export function stepEdges(data: Pick<DiagramData, "edges">, scenario: ScenarioStep[], step: number): Set<number> {
  const out = new Set<number>();
  if (step < 0 || step >= scenario.length) return out;
  const now = new Set(scenario[step].nodes);
  const before = new Set(scenario.slice(0, step).flatMap((s) => s.nodes));
  data.edges.forEach((e, i) => {
    if (now.has(e.to) && (before.has(e.from) || now.has(e.from))) out.add(i);
  });
  return out;
}

/** The value of a counter at progress `t` (0…1), eased out. */
export function countAt(c: Counter, t: number): number {
  const k = Math.max(0, Math.min(1, t));
  const eased = 1 - Math.pow(1 - k, 3);
  const from = c.from ?? 0;
  return from + (c.to - from) * eased;
}

/** A counter's value as text: French grouping (narrow no-break spaces), its decimals, prefix and suffix. */
export function formatCount(c: Counter, value: number): string {
  const decimals = c.decimals ?? 0;
  const text = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value);
  return `${c.prefix ?? ""}${text}${c.suffix ?? ""}`;
}

/** Zoom and pan: `k` the zoom (1 = fit), `x` and `y` the centre's offset as fractions of the full view. */
export type View = { k: number; x: number; y: number };
export const FIT: View = { k: 1, x: 0, y: 0 };
export const MAX_ZOOM = 4;

/** Keeps a view inside the diagram: zoom between 1 and MAX_ZOOM, the visible part within the content. */
export function clampView(v: View): View {
  const k = Math.max(1, Math.min(MAX_ZOOM, v.k));
  const room = (1 - 1 / k) / 2;
  const clamp = (n: number) => Math.max(-room, Math.min(room, n));
  return { k, x: clamp(v.x), y: clamp(v.y) };
}

/** The viewBox that shows a view of a layout's full viewBox. */
export function zoomViewBox(box: [number, number, number, number], v: View): [number, number, number, number] {
  const { k, x, y } = clampView(v);
  const [bx, by, bw, bh] = box;
  const w = bw / k;
  const h = bh / k;
  const cx = bx + bw / 2 + x * bw;
  const cy = by + bh / 2 + y * bh;
  return [round(cx - w / 2), round(cy - h / 2), round(w), round(h)];
}
