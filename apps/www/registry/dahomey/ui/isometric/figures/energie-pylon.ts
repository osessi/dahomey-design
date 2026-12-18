import type { Figure, Part, Vec3 } from "../types";

// A high-voltage pylon: four legs tapering to a mast, two cross arms with insulators, the lines sagging away.
const leg = (x: number, y: number): Part => ({ kind: "line", points: [[x, y, 0], [x * 0.25, y * 0.25, 54]], strong: true });
const brace = (z0: number, z1: number, s0: number, s1: number): Part[] => [
  { kind: "line", points: [[-s0, -s0, z0], [s1, -s1, z1], [s0, s0, z0]] as Vec3[] },
  { kind: "line", points: [[-s0, s0, z0], [s1, s1, z1]] as Vec3[] },
];

const sag = (y: number, z: number): Vec3[] => Array.from({ length: 7 }, (_, k): Vec3 => [k * 8, y, z - Math.sin((k / 6) * Math.PI) * 8 - k * 1.2]);

const figure: Figure = {
  slug: "energie-pylon",
  title: "Pylône haute tension",
  description: "Un pylône de ligne à haute tension et ses câbles : l'isolateur sous le pointeur se soulève, le courant passe.",
  category: "energie",
  tags: ["pylône", "haute tension", "ligne électrique", "réseau", "électricité", "énergie", "transport d'énergie"],
  pro: false,
  parts: [
    { kind: "box", at: [-20, -40, -2], size: [64, 80, 2], r: 3 },
    leg(-14, -14),
    leg(14, -14),
    ...brace(0, 24, 14, 9),
    ...brace(24, 44, 9, 5),
    leg(-14, 14),
    leg(14, 14),
    { kind: "line", points: [[0, -26, 44], [0, 26, 44]], strong: true },
    { kind: "line", points: [[0, -18, 58], [0, 18, 58]], strong: true },
    { kind: "line", points: [[-3.5, -3.5, 54], [0, 0, 66]], strong: true },
    ...[-24, 24].map((y, i): Part => ({ kind: "cyl", at: [0, y, 37], radius: 1.4, h: 7, inset: 0.2, group: `i${i}` })),
    ...[-16, 16].map((y, i): Part => ({ kind: "cyl", at: [0, y, 51], radius: 1.4, h: 7, inset: 0.2, group: `i${i + 2}`, tone: i === 1 ? "accent" : "base" })),
    ...[[-24, 37], [24, 37], [-16, 51], [16, 51]].map(([y, z]): Part => ({ kind: "line", points: sag(y, z) })),
  ],
  groups: { i3: { move: [0, 0, 4] }, i0: { move: [0, 0, 4] }, i1: { move: [0, 0, 4] }, i2: { move: [0, 0, 4] } },
  mark: "i3",
};

export default figure;
