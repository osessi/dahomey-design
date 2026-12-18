import type { Figure, Part } from "../types";

// A phone lying flat: a grid of app tiles on its home screen and a dock; one tile rises.
const tile = (c: number, r: number, g?: string, accent = false): Part => ({ kind: "box", at: [9 + c * 15, 14 + r * 15, 5], size: [11, 11, 2.4], r: 3, inset: 0.5, group: g, tone: accent ? "accent" : "base" });

const figure: Figure = {
  slug: "interface-app-grid",
  title: "Écran d'accueil",
  description: "Un téléphone posé à plat et sa grille d'applications : l'application sous le pointeur se soulève, le dock aussi.",
  category: "interface",
  tags: ["applications", "mobile", "écran d'accueil", "icônes", "téléphone", "app"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [72, 130, 5], r: 10 },
    { kind: "panel", face: "z", at: 5, rect: [4, 4, 68, 126], r: 7, plate: true },
    { kind: "panel", face: "z", at: 5, rect: [30, 7, 42, 9], r: 1 },
    ...[0, 1, 2, 3].flatMap((c) => [0, 1, 2, 3, 4].map((r) => (c === 2 && r === 1 ? tile(c, r, "app", true) : tile(c, r)))),
    { kind: "box", at: [7, 104, 5], size: [58, 17, 2], r: 5, inset: 0.5, group: "dock" },
    ...[0, 1, 2].map((k): Part => ({ kind: "box", at: [12 + k * 17, 107, 7], size: [11, 11, 2], r: 3, inset: 0.5, group: "dock" })),
  ],
  groups: { app: { move: [0, 0, 10] }, dock: { move: [0, 0, 5] } },
  mark: "app",
};

export default figure;
