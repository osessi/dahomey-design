import type { Figure, Part } from "../types";

const FLOORS = 5;
const windows: Part[] = Array.from({ length: FLOORS - 1 }, (_, f) =>
  [6, 20, 34].map((y): Part => ({ kind: "panel", face: "x", at: 40, rect: [y, 20 + f * 16, y + 9, 29 + f * 16], r: 1 })),
).flat();
const side: Part[] = Array.from({ length: FLOORS }, (_, f) =>
  [6, 18, 30].map((x): Part => ({ kind: "panel", face: "y", at: 50, rect: [x, 6 + f * 16, x + 6, 14 + f * 16], r: 1 })),
).flat();

/** A balcony on the front: slab, rail and a plant pot, sliding out with its group. */
const balcony = (f: number): Part[] => {
  const z = 16 + f * 16;
  const g = `b${f}`;
  return [
    { kind: "box", at: [40, 4, z], size: [8, 22, 1.6], r: 0.8, group: g },
    { kind: "line", points: [[48, 4, z + 7], [48, 26, z + 7]], strong: true, group: g },
    { kind: "line", points: [[48, 4, z + 1.6], [48, 4, z + 7]], group: g },
    { kind: "line", points: [[48, 26, z + 1.6], [48, 26, z + 7]], group: g },
    { kind: "cyl", at: [44, 22, z + 1.6], radius: 2, top: 2.6, h: 3.5, inset: 0.4, group: g, tone: f === 2 ? "accent" : "base" },
  ];
};

const figure: Figure = {
  slug: "maison-apartment-block",
  title: "Immeuble d'habitation",
  description: "Un immeuble de cinq étages et ses balcons : le balcon sous le pointeur avance, le réservoir du toit se lève.",
  category: "maison",
  tags: ["immeuble", "appartement", "logement", "ville", "balcon", "résidence", "étages"],
  pro: false,
  parts: [
    { kind: "box", at: [-6, -6, -2], size: [62, 66, 2], r: 2 },
    { kind: "box", at: [0, 0, 0], size: [40, 50, FLOORS * 16 + 2], r: 1 },
    { kind: "panel", face: "x", at: 40, rect: [21, 0, 31, 12], r: 1, plate: true, strong: true },
    ...windows,
    ...side,
    { kind: "cyl", at: [16, 18, 82], radius: 6, h: 9, inset: 0.6, group: "tank" },
    { kind: "cyl", at: [16, 18, 91], radius: 6, top: 1, h: 3, inset: 0.4, group: "tank" },
    ...[1, 2, 3, 4].flatMap(balcony),
  ],
  groups: { tank: { move: [0, 0, 8] }, b1: { move: [6, 0, 0] }, b2: { move: [6, 0, 0] }, b3: { move: [6, 0, 0] }, b4: { move: [6, 0, 0] } },
  mark: "b2",
};

export default figure;
