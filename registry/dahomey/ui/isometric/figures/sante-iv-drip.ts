import type { Figure, Part } from "../types";

const foot = [0, 72, 144, 216, 288].map((deg): Part => {
  const a = (deg * Math.PI) / 180;
  return { kind: "line", points: [[0, 0, 4], [16 * Math.cos(a), 16 * Math.sin(a), 1]], strong: true };
});

const figure: Figure = {
  slug: "sante-iv-drip",
  title: "Perfusion",
  description: "Un pied à perfusion, sa poche et sa chambre compte-gouttes : la poche sous le pointeur se soulève, la goutte tombe.",
  category: "sante",
  tags: ["perfusion", "goutte-à-goutte", "hôpital", "poche", "soins", "santé", "infirmier"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, -1.5], radius: 22, h: 1.5 },
    ...foot,
    ...foot.map((l): Part => ({ kind: "dots", points: [(l as { points: [number, number, number][] }).points[1]], size: 1.6 })),
    { kind: "cyl", at: [0, 0, 1], radius: 1, h: 78, inset: 0.2 },
    { kind: "line", points: [[-12, 0, 79], [12, 0, 79]], strong: true },
    { kind: "line", points: [[-10, 0, 79], [-10, 0, 74]], ends: [null, "bag2"] },
    { kind: "box", at: [-14, -2.5, 54], size: [8, 5, 20], r: 2.5, group: "bag2" },
    { kind: "line", points: [[10, 0, 79], [10, 0, 74]], ends: [null, "bag"] },
    { kind: "box", at: [5, -3, 50], size: [10, 6, 24], r: 3, group: "bag", tone: "accent" },
    { kind: "panel", face: "y", at: 3, rect: [7, 56, 13, 68], r: 0.6, plate: true, group: "bag" },
    { kind: "line", points: [[10, 0, 50], [10, 0, 46]], ends: ["bag", null] },
    { kind: "cyl", at: [10, 0, 38], radius: 1.8, h: 8, inset: 0.3 },
    { kind: "dots", points: [[10, 0, 41]], level: "on", size: 1.2, group: "drop" },
    { kind: "line", points: [[10, 0, 38], [12, 2, 26], [18, 6, 14], [26, 8, 10]] },
  ],
  groups: { bag: { move: [0, 0, 5] }, bag2: { move: [0, 0, 5] }, drop: { move: [0, 0, -3] } },
  mark: "bag",
};

export default figure;
