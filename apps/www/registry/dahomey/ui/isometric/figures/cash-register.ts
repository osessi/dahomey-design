import type { Figure, Part, Vec3 } from "../types";

// The keyboard's top falls from the back (y 8) to the front (y 62).
const kz = (y: number) => 52 - ((y - 8) * 16) / 54;
const key = (x: number, y: number, w: number, d: number): Part => ({
  kind: "line",
  closed: true,
  points: ([[x, y], [x + w, y], [x + w, y + d], [x, y + d]] as [number, number][]).map(([u, v]): Vec3 => [u, v, kz(v) + 0.4]),
});

const figure: Figure = {
  slug: "cash-register",
  title: "Caisse enregistreuse",
  description: "Une caisse enregistreuse et son afficheur : le tiroir sort et montre ses godets à pièces et ses cases à billets.",
  category: "commerce",
  tags: ["caisse", "tiroir-caisse", "paiement", "magasin", "billets", "pièces"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [100, 72, 30], r: 5 },
    { kind: "panel", face: "y", at: 72, rect: [7, 2, 93, 14], r: 2 },
    { kind: "extrude", axis: "x", from: 4, to: 96, profile: [[8, 30], [62, 30], [62, 36], [8, 52]], r: 2, ridges: [3] },
    ...[0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3, 4].map((c) => key(14 + c * 13, 14 + r * 11, 8, 6))),
    key(82, 14, 8, 39),
    { kind: "box", at: [46, 10, kz(10)], size: [8, 6, 64 - kz(10)], r: 1.5 },
    { kind: "box", at: [30, 6, 62], size: [40, 10, 14], r: 2.5, group: "display" },
    { kind: "panel", face: "y", at: 16, rect: [34, 65, 66, 73], r: 1.2, plate: true, group: "display" },
    { kind: "dots", points: [[38, 16, 69], [43, 16, 69], [48, 16, 69]], level: "on", size: 1.2, group: "display" },
    { kind: "box", at: [8, 50, 3], size: [84, 28, 11], r: 1.5, group: "drawer", tone: "accent" },
    ...[0, 1, 2, 3].map((c): Part => ({ kind: "panel", face: "z", at: 14, rect: [11 + c * 20.5, 52, 28 + c * 20.5, 64], r: 1.2, group: "drawer" })),
    ...[0, 1, 2, 3, 4].map((c): Part => ({ kind: "panel", face: "z", at: 14, rect: [11 + c * 16.4, 66, 24.5 + c * 16.4, 75], r: 3, group: "drawer" })),
    { kind: "dots", points: [[16, 70, 14], [35, 71, 14], [50, 69, 14], [68, 71, 14], [83, 70, 14]], level: "m", size: 1.6, group: "drawer" },
    { kind: "panel", face: "y", at: 78, rect: [38, 7, 62, 10], r: 1.5, group: "drawer", strong: true },
  ],
  groups: { drawer: { move: [0, 20, 0] }, display: { move: [0, 0, 7] } },
  mark: "drawer",
};

export default figure;
