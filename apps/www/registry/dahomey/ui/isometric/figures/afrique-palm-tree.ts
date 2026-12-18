import type { Figure, Part, Vec3 } from "../types";

const H = 62;
// Long arching fronds from the crown, each a feathered line.
const fronds: Part[] = [20, 80, 140, 200, 260, 320].flatMap((deg): Part[] => {
  const a = (deg * Math.PI) / 180;
  const p = (r: number, dz: number): Vec3 => [r * Math.cos(a), r * Math.sin(a), H + dz];
  const spine = [p(0, 2), p(10, 9), p(22, 8), p(32, -2)];
  const barbs: Part[] = [12, 20, 27].map((r) => {
    const b = p(r, r < 20 ? 8.5 : r < 26 ? 6 : 2);
    return { kind: "line", points: [[b[0] - 3 * Math.sin(a), b[1] + 3 * Math.cos(a), b[2] - 3], b, [b[0] + 3 * Math.sin(a), b[1] - 3 * Math.cos(a), b[2] - 3]] };
  });
  return [{ kind: "line", points: spine, strong: true }, ...barbs];
});

const bunch = (x: number, y: number, g: string, accent = false): Part[] => [
  { kind: "line", points: [[x * 0.3, y * 0.3, H], [x, y, H - 6]], ends: [null, g] },
  { kind: "sphere", at: [x, y, H - 9], radius: 4.2, group: g, tone: accent ? "accent" : "base" },
];

const figure: Figure = {
  slug: "afrique-palm-tree",
  title: "Palmier à huile",
  description: "Un palmier à huile au tronc annelé, ses palmes et ses régimes : le régime sous le pointeur se balance.",
  category: "afrique",
  tags: ["palmier", "palmier à huile", "régime", "arbre", "palmeraie", "huile de palme", "bénin"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, -2], radius: 30, h: 2 },
    ...[0, 1, 2, 3, 4, 5, 6].map((k): Part => ({ kind: "cyl", at: [0, 0, k * 9], radius: 4.6 - k * 0.2, top: 4.2 - k * 0.2, h: 9, inset: 0.4 })),
    ...fronds.slice(0, 12),
    ...bunch(-3, -5, "r0"),
    ...bunch(-5, 3, "r1"),
    { kind: "sphere", at: [0, 0, H + 1], radius: 4 },
    ...bunch(5, 2, "r2", true),
    ...fronds.slice(12),
  ],
  groups: { r0: { move: [3, -3, 1.5] }, r1: { move: [3, -3, 1.5] }, r2: { move: [3, -3, 1.5] } },
  mark: "r2",
};

export default figure;
