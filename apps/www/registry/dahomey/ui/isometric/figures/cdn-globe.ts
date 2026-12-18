import type { Figure, Part, Vec3 } from "../types";

const R = 22;
const C: Vec3 = [0, 0, 40];
// Toward the camera: a point of the sphere is seen when its normal leans this way.
const VIEW: Vec3 = [0.612, 0.612, 0.5];

/** The visible half of a circle drawn on the globe, from a centre and two axes. */
function arc(c: Vec3, a: Vec3, b: Vec3): Vec3[] {
  const out: Vec3[] = [];
  for (let k = 0; k <= 72; k++) {
    const t = (k / 72) * Math.PI * 2;
    const p: Vec3 = [c[0] + a[0] * Math.cos(t) + b[0] * Math.sin(t), c[1] + a[1] * Math.cos(t) + b[1] * Math.sin(t), c[2] + a[2] * Math.cos(t) + b[2] * Math.sin(t)];
    const n = [(p[0] - C[0]) / R, (p[1] - C[1]) / R, (p[2] - C[2]) / R];
    if (n[0] * VIEW[0] + n[1] * VIEW[1] + n[2] * VIEW[2] > 0.02) out.push(p);
    else if (out.length) break;
  }
  return out;
}

const lat = (h: number): Part => {
  const r = Math.sqrt(R * R - h * h);
  return { kind: "line", points: arc([C[0], C[1], C[2] + h], [r, 0, 0], [0, r, 0]), group: "globe" };
};
const merid = (deg: number): Part => {
  const a = (deg * Math.PI) / 180;
  return { kind: "line", points: arc(C, [R * Math.cos(a), R * Math.sin(a), 0], [0, 0, R]), group: "globe" };
};

// Edge servers around the globe, each fed by a link from the stand.
const edges = [
  { id: "e0", x: -40, y: 6 },
  { id: "e1", x: 6, y: -40 },
  { id: "e2", x: 30, y: 30 },
  { id: "e3", x: -12, y: 40 },
  { id: "e4", x: 40, y: -10 },
];
const server = (e: (typeof edges)[number]): Part[] => [
  { kind: "box", at: [e.x - 6, e.y - 6, 0], size: [12, 12, 9], r: 1.5, group: e.id },
  { kind: "dots", points: [[e.x + 6, e.y - 2, 5.5]], level: e.id === "e2" ? "on" : "m", size: 1, group: e.id },
];
const behind = edges.filter((e) => e.x + e.y < 0);
const ahead = edges.filter((e) => e.x + e.y >= 0);

const figure: Figure = {
  slug: "cdn-globe",
  title: "Réseau de diffusion",
  description: "Un globe relié à ses serveurs de bordure, comme un CDN : le serveur sous le pointeur se soulève, sa liaison suit.",
  category: "donnees",
  tags: ["cdn", "globe", "réseau", "diffusion", "edge", "latence", "monde"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, -3], radius: 52, h: 3 },
    ...edges.map((e): Part => ({ kind: "line", points: [[0, 0, 0], [e.x, e.y, 0]], ends: [null, e.id] })),
    ...behind.flatMap(server),
    { kind: "cyl", at: [0, 0, 0], radius: 9, top: 3, h: 16, inset: 0.8 },
    { kind: "sphere", at: C, radius: R, group: "globe", tone: "accent" },
    lat(9),
    lat(-10),
    merid(-20),
    merid(40),
    ...ahead.flatMap(server),
  ],
  groups: { globe: { move: [0, 0, 6] }, ...Object.fromEntries(edges.map((e) => [e.id, { move: [0, 0, 8] }])) },
  mark: "globe",
};

export default figure;
