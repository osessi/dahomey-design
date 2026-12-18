import type { Figure, Part } from "../types";

// A smoke detector on its ceiling plate (drawn lying up): a vented cover, the sensing chamber, a test button.
const figure: Figure = {
  slug: "securite-smoke-detector",
  title: "Détecteur de fumée",
  description: "Un détecteur de fumée et son socle : le capot se soulève sur la chambre de détection, le bouton de test s'enfonce.",
  category: "securite",
  tags: ["détecteur", "fumée", "incendie", "alarme", "plafond", "prévention"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, 0], radius: 34, h: 3, inset: 1.2 },
    { kind: "cyl", at: [0, 0, 3], radius: 12, h: 8, inset: 1 },
    { kind: "dots", points: [0, 1, 2, 3, 4, 5].map((k): [number, number, number] => [8 * Math.cos(k), 8 * Math.sin(k), 11]), size: 1 },
    { kind: "cyl", at: [0, 0, 3], radius: 28, top: 24, h: 12, inset: 1.4, group: "cover", tone: "accent" },
    ...Array.from({ length: 10 }, (_, k): Part => {
      const a = -Math.PI / 4 + (k - 4.5) * 0.24;
      return { kind: "line", points: [[27 * Math.cos(a), 27 * Math.sin(a), 5], [24.5 * Math.cos(a), 24.5 * Math.sin(a), 13]], group: "cover" };
    }),
    { kind: "line", closed: true, points: Array.from({ length: 40 }, (_, k): [number, number, number] => [14 * Math.cos((k / 40) * Math.PI * 2), 14 * Math.sin((k / 40) * Math.PI * 2), 15.1]), group: "cover" },
    { kind: "dots", points: [[-12, 10, 15.1]], level: "on", size: 1.4, group: "cover" },
    { kind: "cyl", at: [0, 0, 15], radius: 6, h: 2, inset: 0.6, group: "button" },
  ],
  groups: { cover: { move: [0, 0, 12] }, button: { move: [0, 0, -1.4] } },
  mark: "cover",
};

export default figure;
