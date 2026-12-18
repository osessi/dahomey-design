import type { Figure, Part, Vec3 } from "../types";

// An awalé board (adji in Benin): two rows of six pits along the board, a store at each end,
// four seeds per pit at the start. The board runs along -y so the rows read left to right.
const pits: { x: number; y: number }[] = [];
for (const x of [-6, 6]) for (let i = 0; i < 6; i++) pits.push({ x, y: 25 - i * 10 });

const seeds = (x: number, y: number, n: number): Vec3[] =>
  [[-1.6, -1.6], [1.6, -1.4], [-1.4, 1.6], [1.5, 1.5], [0, 0]].slice(0, n).map(([dx, dy]): Vec3 => [x + dx, y + dy, 9.2]);

const counts = [4, 4, 3, 5, 4, 4, 4, 2, 4, 5, 4, 4];

const figure: Figure = {
  slug: "afrique-awale",
  title: "Awalé",
  description: "Un plateau d'awalé, l'adji du Bénin, ses deux rangées de cases et ses graines : les graines de la case sous le pointeur se soulèvent.",
  category: "afrique",
  tags: ["awalé", "adji", "jeu", "graines", "plateau", "bénin", "afrique de l'ouest"],
  pro: false,
  parts: [
    { kind: "box", at: [-16, -44, -2], size: [32, 88, 2], r: 3 },
    { kind: "box", at: [-6, -30, 0], size: [12, 60, 3], r: 2 },
    { kind: "box", at: [-13, -42, 3], size: [26, 84, 6], r: 5, tone: "accent" },
    { kind: "panel", face: "z", at: 9, rect: [-6, -40, 6, -32], r: 4, plate: true },
    { kind: "panel", face: "z", at: 9, rect: [-6, 32, 6, 40], r: 4, plate: true },
    ...pits.map(({ x, y }): Part => ({ kind: "panel", face: "z", at: 9, rect: [x - 4, y - 4, x + 4, y + 4], r: 4, plate: true })),
    { kind: "dots", points: seeds(0, -36, 5), size: 1.3 },
    ...pits.map(({ x, y }, i): Part => ({ kind: "dots", points: seeds(x, y, counts[i]), size: 1.3, group: `p${i % 4}` })),
  ],
  groups: { p0: { move: [0, 0, 5] }, p1: { move: [0, 0, 5] }, p2: { move: [0, 0, 5] }, p3: { move: [0, 0, 5] } },
  mark: "p2",
};

export default figure;
