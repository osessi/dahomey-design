import type { Figure, Part, Vec3 } from "../types";

// A vector store: a stack of database discs and, above it, a cube frame holding a cloud of embedding points.
const corners = (s: number, z0: number): Vec3[][] => {
  const c: [number, number][] = [[-s, -s], [s, -s], [s, s], [-s, s]];
  return [c.map(([x, y]): Vec3 => [x, y, z0]), c.map(([x, y]): Vec3 => [x, y, z0 + 2 * s])];
};
const POINTS: Vec3[] = [[-10, -6, 50], [-4, 8, 58], [6, -10, 62], [10, 4, 52], [-8, 10, 70], [2, 0, 66], [12, -2, 74], [-12, -12, 64], [4, 12, 76], [-2, -8, 78], [8, 8, 60]];

const figure: Figure = {
  slug: "ia-vector-store",
  title: "Base vectorielle",
  description: "Une base de données vectorielle et son nuage de plongements : le nuage monte, le disque du dessus se soulève.",
  category: "ia",
  tags: ["vecteurs", "plongements", "embeddings", "rag", "recherche", "mémoire"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, 0], radius: 22, h: 10, inset: 1.2 },
    { kind: "cyl", at: [0, 0, 11], radius: 22, h: 10, inset: 1.2 },
    { kind: "cyl", at: [0, 0, 22], radius: 22, h: 10, inset: 1.2, group: "top", tone: "accent" },
    { kind: "dots", points: [[16, 16, 5], [16, 16, 16]], level: "on", size: 1.3 },
    ...corners(20, 40).map((pts): Part => ({ kind: "line", closed: true, points: pts, group: "cloud" })),
    ...[[-20, -20], [20, -20], [20, 20], [-20, 20]].map(([x, y]): Part => ({ kind: "line", points: [[x, y, 40], [x, y, 80]], group: "cloud" })),
    { kind: "dots", points: POINTS, size: 2, group: "cloud" },
    { kind: "dots", points: [[2, 0, 66], [10, 4, 52], [8, 8, 60]], level: "on", size: 2.4, group: "cloud" },
    { kind: "line", points: [[2, 0, 66], [10, 4, 52], [8, 8, 60], [2, 0, 66]], strong: true, group: "cloud" },
  ],
  groups: { cloud: { move: [0, 0, 8] }, top: { move: [0, 0, 6] } },
  mark: "cloud",
};

export default figure;
