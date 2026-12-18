import type { Figure, Part, Vec3 } from "../types";

// A bus shelter facing +y: a back wall, a glazed side, a roof, a bench, a timetable and the stop sign.
const disc = (x: number, y: number, z: number, r: number): Vec3[] => Array.from({ length: 28 }, (_, k): Vec3 => [x + r * Math.cos((k / 28) * Math.PI * 2), y, z + r * Math.sin((k / 28) * Math.PI * 2)]);

const figure: Figure = {
  slug: "transport-bus-stop",
  title: "Abribus",
  description: "Un abribus, son banc, ses horaires et son panneau d'arrêt : le panneau se dresse, la valise posée sur le banc se soulève.",
  category: "transport",
  tags: ["abribus", "arrêt", "bus", "transport en commun", "horaires", "attente"],
  pro: false,
  parts: [
    { kind: "box", at: [-10, -6, -2], size: [96, 46, 2], r: 3 },
    { kind: "box", at: [0, 0, 0], size: [64, 3, 44], r: 1 },
    { kind: "panel", face: "y", at: 3, rect: [6, 22, 22, 38], r: 1, plate: true },
    ...[0, 1, 2, 3].map((k): Part => ({ kind: "line", points: [[9, 3.1, 34 - k * 3.5], [k % 2 ? 15 : 19, 3.1, 34 - k * 3.5]] })),
    { kind: "line", closed: true, points: [[0, 3, 2], [0, 22, 2], [0, 22, 42], [0, 3, 42]], strong: true },
    { kind: "box", at: [10, 4, 12], size: [44, 9, 2.4], r: 1.2 },
    ...[14, 48].map((x): Part => ({ kind: "box", at: [x, 6, 0], size: [2, 5, 12], r: 0.6 })),
    { kind: "box", at: [34, 5, 14.4], size: [12, 6, 10], r: 1.5, group: "bag" },
    { kind: "box", at: [38, 7, 24.4], size: [4, 2, 2], r: 0.6, inset: 0.2, group: "bag" },
    { kind: "box", at: [-4, -2, 44], size: [72, 26, 3], r: 1.5 },
    { kind: "cyl", at: [76, 30, 0], radius: 1.4, h: 44, group: "sign" },
    { kind: "cyl", axis: "y", at: [76, 30.5, 50], radius: 8, h: 1.2, inset: 1.2, group: "sign", tone: "accent" },
    { kind: "line", closed: true, points: disc(76, 31.8, 50, 4), group: "sign" },
  ],
  groups: { sign: { move: [0, 0, 6] }, bag: { move: [0, 0, 8] } },
  mark: "sign",
};

export default figure;
