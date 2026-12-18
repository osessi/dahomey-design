import type { Figure, Part } from "../types";

// The cloud: balls spread across the view, the big one in the middle, back to front.
const puffs: [number, number, number, number][] = [
  [-4, -4, 50, 11],
  [12, -12, 44, 8],
  [-14, 12, 44, 8],
  [4, 6, 44, 9],
  [-6, 14, 41, 6],
  [14, -4, 41, 6],
];

const figure: Figure = {
  slug: "fichiers-cloud-upload",
  title: "Envoi vers le cloud",
  description: "Un fichier envoyé vers le nuage : la flèche monte, le nuage se soulève, la carte du fichier suit.",
  category: "fichiers",
  tags: ["cloud", "nuage", "envoi", "upload", "sauvegarde", "synchronisation", "stockage"],
  pro: false,
  parts: [
    { kind: "box", at: [-20, -20, 0], size: [40, 40, 3], r: 3, group: "card" },
    ...[-10, -5, 0].map((y, k): Part => ({ kind: "line", points: [[-12, y + 14, 3], [k === 0 ? -2 : 6, y + 14, 3]], group: "card" })),
    { kind: "extrude", axis: "y", from: -1.5, to: 1.5, profile: [[-2.5, 6], [2.5, 6], [2.5, 16], [-2.5, 16]], r: 0.8, group: "arrow", tone: "accent" },
    { kind: "extrude", axis: "y", from: -1.5, to: 1.5, profile: [[-8, 16], [8, 16], [0, 25]], r: 1, group: "arrow", tone: "accent" },
    ...puffs.map(([x, y, z, r]): Part => ({ kind: "sphere", at: [x, y, z], radius: r, group: "cloud" })),
  ],
  groups: { arrow: { move: [0, 0, 8] }, cloud: { move: [0, 0, 6] }, card: { move: [0, 0, 4] } },
  mark: "arrow",
  spread: 0.3,
};

export default figure;
