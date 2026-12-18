import type { Figure, Part, Vec3 } from "../types";

/** A long, narrow hull along x. */
function hull(cx: number, cy: number, L: number, W: number): [number, number][] {
  const pts: [number, number][] = [];
  for (let k = 0; k <= 10; k++) {
    const t = -1 + (2 * k) / 10;
    pts.push([cx + t * L, cy + W * Math.sqrt(1 - t * t)]);
  }
  for (let k = 9; k >= 1; k--) pts.push([pts[k][0], 2 * cy - pts[k][1]]);
  return pts;
}

/** A market boat: hull, a basin of produce and a basket. */
function boat(cx: number, cy: number, g: string, accent: boolean): Part[] {
  const f = (dx: number, dy: number, R: number): Part => ({ kind: "sphere", at: [cx + dx, cy + dy, 9 + R * 0.6], radius: R, group: g, tone: accent ? "accent" : "base" });
  return [
    { kind: "slab", points: hull(cx, cy, 38, 8), z: 0, h: 7, top: 1.15, r: 2, group: g },
    { kind: "cyl", at: [cx - 14, cy, 5], radius: 5, top: 7, h: 4, inset: 0.6, group: g },
    f(-16, -2, 2.4),
    f(-12, 2, 2.4),
    { kind: "cyl", at: [cx + 8, cy, 5], radius: 4.5, top: 6, h: 6, inset: 0.6, group: g },
    f(8, 0, 3),
    { kind: "line", points: [[cx + 26, cy - 2, 6], [cx + 40, cy - 6, 20]], strong: true, group: g },
  ];
}

// Short wake lines on the water behind a hull.
const wake = (x: number, y: number): Part[] =>
  [-1, 0, 1].map((s, k): Part => ({ kind: "line", points: [[x - 6 - k * 3, y + s * 9, 0], [x + 6 - k * 2, y + s * 5, 0]] as Vec3[] }));

const stilt = (x: number, y: number): Part => ({ kind: "cyl", at: [x, y, 0], radius: 1, h: 16, inset: 0.2 });

const figure: Figure = {
  slug: "afrique-ganvie-market",
  title: "Marché flottant de Ganvié",
  description: "Le marché flottant de Ganvié sur le lac Nokoué, pirogues chargées de bassines : la pirogue sous le pointeur glisse.",
  category: "afrique",
  tags: ["ganvié", "marché flottant", "lac nokoué", "pirogue", "lagune", "commerce", "bénin"],
  pro: false,
  parts: [
    stilt(-46, -30),
    stilt(-22, -30),
    stilt(-46, -14),
    { kind: "box", at: [-48, -32, 16], size: [28, 20, 2], r: 1 },
    { kind: "box", at: [-44, -30, 18], size: [20, 16, 12], r: 1 },
    { kind: "extrude", axis: "y", from: -33, to: -11, profile: [[-48, 29], [-20, 29], [-34, 38]], r: 1, ridges: [2] },
    stilt(-22, -14),
    ...wake(-48, -2),
    ...wake(-38, 26),
    ...boat(-6, -2, "b0", false),
    ...boat(4, 26, "b1", true),
  ],
  groups: { b0: { move: [14, 0, 0] }, b1: { move: [-14, 0, 0] } },
  mark: "b1",
};

export default figure;
