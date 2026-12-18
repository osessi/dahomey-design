import type { Figure, Part, Vec3 } from "../types";

// A glass jar of coins, drawn as lines so the stacks show through, and a sprout growing from the lid.
const R = 20;
const ring = (r: number, z: number): Vec3[] => Array.from({ length: 48 }, (_, k): Vec3 => [r * Math.cos((k / 48) * Math.PI * 2), r * Math.sin((k / 48) * Math.PI * 2), z]);
const side = (s: number): Vec3[] => [[(s * R) / Math.SQRT2, (-s * R) / Math.SQRT2, 0], [(s * R) / Math.SQRT2, (-s * R) / Math.SQRT2, 34]];
const stack = (x: number, y: number, n: number): Part[] => Array.from({ length: n }, (_, i): Part => ({ kind: "cyl", at: [x, y, 1 + i * 2.7], radius: 6.5, h: 2.5, inset: 0.6 }));
const leaf = (z: number, dx: number): Part => ({ kind: "slab", points: [[0, -1], [dx * 0.5, -5], [dx, -1], [dx * 0.5, 3]], z, h: 1, r: 1.5, group: "plant", tone: "accent" });

const figure: Figure = {
  slug: "finance-savings-plant",
  title: "Épargne qui pousse",
  description: "Un bocal de verre plein de pièces d'où pousse une jeune plante : la plante grandit, la pièce posée à côté rejoint le bocal.",
  category: "finance",
  tags: ["épargne", "croissance", "intérêts", "plante", "bocal", "placement"],
  pro: false,
  parts: [
    { kind: "box", at: [-30, -30, -3], size: [70, 64, 3], r: 5 },
    ...stack(-6, -6, 7),
    ...stack(7, -3, 5),
    ...stack(-3, 8, 4),
    { kind: "line", closed: true, points: ring(R, 0), strong: true },
    { kind: "line", points: side(1), strong: true },
    { kind: "line", points: side(-1), strong: true },
    { kind: "line", closed: true, points: ring(R, 34), strong: true },
    { kind: "cyl", at: [0, 0, 34], radius: 16, h: 5, inset: 1 },
    { kind: "line", points: [[0, 0, 39], [0, 0, 60]], strong: true, group: "plant" },
    leaf(50, -14),
    leaf(57, 12),
    { kind: "cyl", at: [28, 20, 0], radius: 6.5, h: 2.5, inset: 0.6, group: "coin" },
  ],
  groups: { plant: { move: [0, 0, 8] }, coin: { move: [-10, -8, 40] } },
  mark: "plant",
};

export default figure;
