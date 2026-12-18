import type { Figure, Part, Vec3 } from "../types";

const rad = (k: number) => ((k * 60 - 30) * Math.PI) / 180;
const hex = (radii: number[]): [number, number][] => radii.map((r, k) => [r * Math.cos(rad(k)), r * Math.sin(rad(k))]);
const ring = (r: number, z: number): Vec3[] => hex([r, r, r, r, r, r]).map(([x, y]) => [x, y, z]);

const figure: Figure = {
  slug: "graphiques-radar",
  title: "Graphique radar",
  description: "Un graphique radar sur son hexagone : le profil sous le pointeur se soulève de la grille.",
  category: "graphiques",
  tags: ["radar", "araignée", "compétences", "profil", "comparaison", "graphique"],
  pro: false,
  parts: [
    { kind: "slab", points: hex([38, 38, 38, 38, 38, 38]), z: -3, h: 3, r: 3 },
    ...[12, 24].map((r): Part => ({ kind: "line", points: ring(r, 0), closed: true })),
    ...ring(34, 0).map((p): Part => ({ kind: "line", points: [[0, 0, 0], p] })),
    { kind: "slab", points: hex([30, 22, 28, 18, 32, 24]), z: 0, h: 2, r: 1.5, group: "team" },
    { kind: "slab", points: hex([20, 30, 16, 26, 18, 30]), z: 2, h: 2.5, r: 1.5, group: "me", tone: "accent" },
  ],
  groups: { team: { move: [0, 0, 6] }, me: { move: [0, 0, 12] } },
  mark: "me",
};

export default figure;
