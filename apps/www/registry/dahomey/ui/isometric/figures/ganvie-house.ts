import type { Figure, Part, Vec3 } from "../types";

const oval = (rx: number, ry: number, cx: number, cy: number): Part => ({
  kind: "line",
  points: Array.from({ length: 44 }, (_, k): Vec3 => [cx + rx * Math.cos((k / 44) * 2 * Math.PI), cy + ry * Math.sin((k / 44) * 2 * Math.PI), 0]),
  closed: true,
});

const stilts: Part[] = (
  [
    [0, 0],
    [40, 0],
    [0, 32],
    [20, 16],
    [40, 32],
  ] as const
).map(([x, y]): Part => ({ kind: "cyl", at: [x, y, 0], radius: 1.3, h: 15, inset: 0.4 }));

// The moored pirogue: a lens along y, to the right of the ladder.
const lens: [number, number][] = [];
for (let k = 0; k <= 10; k++) {
  const t = -1 + (2 * k) / 10;
  lens.push([60 + 5 * Math.sqrt(1 - t * t), 16 + t * 26]);
}
for (let k = 9; k >= 1; k--) lens.push([120 - lens[k][0], lens[k][1]]);

const figure: Figure = {
  slug: "ganvie-house",
  title: "Maison sur pilotis de Ganvié",
  description: "Une case sur pilotis du lac Nokoué et sa pirogue : le toit de chaume se lève, la pirogue s'éloigne.",
  category: "afrique",
  tags: ["ganvié", "pilotis", "lac nokoué", "bénin", "village lacustre", "case", "pirogue"],
  pro: false,
  parts: [
    oval(58, 50, 22, 16),
    oval(44, 36, 22, 16),
    ...stilts,
    { kind: "box", at: [-4, -4, 15], size: [50, 42, 3], r: 1.5 },
    { kind: "box", at: [2, 2, 18], size: [34, 28, 20], r: 1.5 },
    { kind: "panel", face: "y", at: 30, rect: [10, 18, 20, 33], r: 1.5, plate: true },
    { kind: "panel", face: "x", at: 36, rect: [8, 25, 20, 32], r: 1 },
    { kind: "line", points: [[46, 12, 15], [50, 12, 0]], strong: true },
    { kind: "line", points: [[46, 18, 15], [50, 18, 0]], strong: true },
    { kind: "line", points: [[47, 12, 11], [47, 18, 11]] },
    { kind: "line", points: [[48, 12, 7], [48, 18, 7]] },
    { kind: "line", points: [[49, 12, 3], [49, 18, 3]] },
    { kind: "taper", at: [-6, -6, 37], size: [50, 42, 16], top: [24, 2], r: 2, group: "roof", tone: "accent" },
    { kind: "slab", points: lens, z: 0, h: 5, top: 1.25, r: 1.5, group: "boat" },
  ],
  groups: { roof: { move: [0, 0, 10] }, boat: { move: [0, 14, 0] } },
  mark: "roof",
};

export default figure;
