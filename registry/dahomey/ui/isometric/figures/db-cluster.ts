import type { Figure, Part } from "../types";

// Three database stacks on a plate, replicated over the links that join their feet.
const nodes = [
  { id: "a", x: 0, y: 0 },
  { id: "b", x: 0, y: 44 },
  { id: "c", x: 38, y: 22 },
];

function stack(x: number, y: number, group: string, lit: boolean): Part[] {
  return [0, 1, 2].flatMap((i): Part[] => [
    { kind: "cyl", at: [x, y, 4 + i * 10], radius: 12, h: 7, inset: 1, group, tone: lit && i === 2 ? "accent" : "base" },
    { kind: "dots", points: [[x + 9.5, y + 7, 7.5 + i * 10]], level: lit && i === 1 ? "on" : "m", size: 1, group },
  ]);
}

const links: [string, string][] = [
  ["a", "b"],
  ["a", "c"],
  ["b", "c"],
];
const pos = (id: string) => nodes.find((n) => n.id === id)!;

const figure: Figure = {
  slug: "db-cluster",
  title: "Grappe de bases de données",
  description: "Trois bases de données répliquées entre elles : celle sous le pointeur se soulève, ses liaisons la suivent.",
  category: "donnees",
  tags: ["base de données", "réplication", "cluster", "grappe", "haute disponibilité", "sql"],
  pro: false,
  parts: [
    { kind: "slab", points: [[-18, -16], [-18, 60], [56, 38], [56, 6]], z: 0, h: 4, r: 8 },
    ...links.map(([p, q]): Part => ({ kind: "line", points: [[pos(p).x, pos(p).y, 4], [pos(q).x, pos(q).y, 4]], ends: [p, q], strong: true })),
    ...nodes.flatMap((n) => stack(n.x, n.y, n.id, n.id === "c")),
  ],
  groups: { a: { move: [0, 0, 12] }, b: { move: [0, 0, 12] }, c: { move: [0, 0, 12] } },
  mark: "c",
};

export default figure;
