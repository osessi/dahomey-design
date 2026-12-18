import type { Figure, Part, Vec3 } from "../types";

// A cloud of puffs above three data blocks that rise to it on their upload lines.
const puffs: { at: Vec3; r: number }[] = [
  { at: [-12, -10, 56], r: 13 },
  { at: [8, -14, 54], r: 11 },
  { at: [-18, 8, 52], r: 11 },
  { at: [0, 0, 58], r: 16 },
  { at: [16, 4, 52], r: 11 },
  { at: [-2, 18, 50], r: 11 },
];
const blocks = [
  { id: "b0", x: -16, y: 10 },
  { id: "b1", x: 4, y: -4 },
  { id: "b2", x: 12, y: 18 },
].sort((a, b) => a.x + a.y - (b.x + b.y));

const figure: Figure = {
  slug: "data-cloud",
  title: "Stockage dans le cloud",
  description: "Un nuage et trois blocs de données qui montent vers lui : le bloc sous le pointeur s'élève, le nuage aussi.",
  category: "donnees",
  tags: ["cloud", "nuage", "stockage", "synchronisation", "envoi", "données"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 4, -3], radius: 36, h: 3 },
    ...blocks.map((b): Part => ({ kind: "line", points: [[b.x + 5, b.y + 5, 10], [b.x * 0.6 + 2, b.y * 0.6 + 2, 40]], ends: [b.id, "cloud"] })),
    ...blocks.map((b): Part => ({ kind: "box", at: [b.x, b.y, 0], size: [10, 10, 10], r: 1.5, group: b.id })),
    ...puffs.map((p, i): Part => ({ kind: "sphere", at: p.at, radius: p.r, group: "cloud", tone: i === 3 ? "accent" : "base" })),
  ],
  groups: { cloud: { move: [0, 0, 6] }, b0: { move: [0, 0, 12] }, b1: { move: [0, 0, 12] }, b2: { move: [0, 0, 12] } },
  mark: "cloud",
};

export default figure;
