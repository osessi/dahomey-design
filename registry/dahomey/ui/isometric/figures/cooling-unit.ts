import type { Figure, Part } from "../types";

/** A fan in the unit's top: a ring, a hub and four blades. */
function fan(x: number, y: number, z: number, id: string, lit: boolean): Part[] {
  const blades: Part[] = [0, 1, 2, 3].map((k): Part => {
    const a = (k * Math.PI) / 2 + 0.5;
    const b = a + 0.5;
    return { kind: "slab", points: [[x + 3 * Math.cos(a), y + 3 * Math.sin(a)], [x + 10 * Math.cos(a), y + 10 * Math.sin(a)], [x + 10 * Math.cos(b), y + 10 * Math.sin(b)]], z: z + 1, h: 0.8, r: 0.8, group: id };
  });
  return [
    { kind: "cyl", at: [x, y, z], radius: 12, h: 1.2, inset: 0.6, group: id, tone: lit ? "accent" : "base" },
    ...blades,
    { kind: "cyl", at: [x, y, z + 1], radius: 3, h: 1.6, inset: 0.5, group: id },
  ];
}

const figure: Figure = {
  slug: "cooling-unit",
  title: "Climatiseur de salle serveur",
  description: "Une armoire de refroidissement de salle serveur et ses deux ventilateurs : celui sous le pointeur se soulève.",
  category: "donnees",
  tags: ["refroidissement", "climatisation", "ventilateur", "datacenter", "température", "air"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [32, 60, 34], r: 3 },
    { kind: "panel", face: "z", at: 34, rect: [2.5, 2.5, 29.5, 57.5], r: 2, plate: true },
    ...[0, 1, 2, 3, 4, 5, 6].map((k): Part => ({ kind: "line", points: [[32, 6, 6 + k * 3], [32, 54, 6 + k * 3]] })),
    { kind: "panel", face: "y", at: 60, rect: [6, 22, 26, 30], r: 1.5 },
    { kind: "dots", points: [[10, 60, 26], [14, 60, 26]], level: "on", size: 1 },
    ...fan(16, 16, 34, "f0", false),
    ...fan(16, 44, 34, "f1", true),
  ],
  groups: { f0: { move: [0, 0, 8] }, f1: { move: [0, 0, 8] } },
  mark: "f1",
};

export default figure;
