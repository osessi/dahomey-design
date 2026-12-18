import type { Figure, Part } from "../types";

const figure: Figure = {
  slug: "card-stack",
  title: "Pile de cartes",
  description: "Des cartes d'interface empilées : celle sous le pointeur se soulève, ses voisines la suivent.",
  category: "interface",
  tags: ["carte", "card", "liste", "profil", "interface", "composant", "ui"],
  pro: false,
  parts: [0, 1, 2, 3].flatMap((i): Part[] => {
    const x = i * 5;
    const y = -i * 3;
    const z = i * 7;
    const t = z + 3;
    const group = `c${i}`;
    return [
      { kind: "box", at: [x, y, z], size: [44, 56, 3], r: 4, group, tone: i === 3 ? "accent" : "base" },
      { kind: "cyl", at: [x + 10, y + 44, t], radius: 5, h: 0.6, inset: 0.6, group },
      { kind: "line", points: [[x + 7, y + 34, t], [x + 7, y + 14, t]], strong: true, group },
      { kind: "line", points: [[x + 13, y + 34, t], [x + 13, y + 20, t]], group },
      { kind: "panel", face: "z", at: t, rect: [x + 22, y + 8, x + 38, y + 48], r: 2, group },
    ];
  }),
  groups: Object.fromEntries([0, 1, 2, 3].map((i) => [`c${i}`, { move: [0, 0, 8] }])),
  mark: "c3",
  spread: 0.35,
};

export default figure;
