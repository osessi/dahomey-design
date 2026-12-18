import type { Figure, Part } from "../types";

// The cage: upright slats round the pressing basket.
const slats: Part[] = Array.from({ length: 10 }, (_, k): Part => {
  const a = ((-60 + k * 18) * Math.PI) / 180;
  return { kind: "line", points: [[13 * Math.cos(a), 13 * Math.sin(a), 8], [13 * Math.cos(a), 13 * Math.sin(a), 30]] };
});

const nut = (x: number, y: number, z: number): Part => ({ kind: "sphere", at: [x, y, z], radius: 3, group: "bunch" });

const figure: Figure = {
  slug: "afrique-palm-oil-press",
  title: "Presse à huile de palme",
  description: "Une presse à vis pour l'huile de palme rouge, sa jarre et un régime de noix : la presse descend, la jarre se lève.",
  category: "afrique",
  tags: ["huile de palme", "presse", "palmier à huile", "régime", "artisanat", "cuisine", "bénin"],
  pro: false,
  parts: [
    { kind: "box", at: [-24, -24, -2], size: [74, 66, 2], r: 3 },
    { kind: "cyl", at: [0, 0, 0], radius: 18, h: 8, inset: 1 },
    { kind: "cyl", at: [0, 0, 8], radius: 13, h: 22, inset: 0.8 },
    ...slats,
    { kind: "line", points: [[-18, 0, 0], [-18, 0, 50], [18, 0, 50], [18, 0, 0]], strong: true },
    { kind: "cyl", at: [0, 0, 30], radius: 1.6, h: 22, inset: 0.3, group: "screw" },
    { kind: "cyl", at: [0, 0, 30], radius: 12.5, h: 3, inset: 0.6, group: "screw", tone: "accent" },
    { kind: "line", points: [[-12, 0, 52], [12, 0, 52]], strong: true, group: "screw" },
    { kind: "line", points: [[18, 2, 3], [24, 6, 2]], strong: true },
    { kind: "cyl", at: [28, 10, 0], radius: 5, top: 4, h: 8, rings: [[4, 7]], inset: 0.6, group: "jar" },
    nut(-6, 30, 3),
    nut(0, 32, 3),
    nut(-3, 27, 7),
    nut(-8, 34, 6),
    nut(-2, 36, 6),
  ],
  groups: { screw: { move: [0, 0, -6] }, jar: { move: [0, 0, 6] }, bunch: { move: [0, 0, 5] } },
  mark: "screw",
};

export default figure;
