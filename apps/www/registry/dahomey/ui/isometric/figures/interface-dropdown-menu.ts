import type { Figure, Part } from "../types";

// A select field and its open menu, four options, the chosen one raised.
const item = (k: number, g?: string, accent = false): Part[] => [
  { kind: "box", at: [6, 34 + k * 14, 8 + (g ? 0 : 0)], size: [76, 11, 2], r: 3, inset: 0.5, group: g, tone: accent ? "accent" : "base" },
  { kind: "line", points: [[14, 39.5 + k * 14, 10.1], [k % 2 ? 46 : 56, 39.5 + k * 14, 10.1]], group: g },
];

const figure: Figure = {
  slug: "interface-dropdown-menu",
  title: "Menu déroulant",
  description: "Un champ de sélection et son menu ouvert : l'option sous le pointeur se soulève, le menu se replie vers le champ.",
  category: "interface",
  tags: ["menu", "liste déroulante", "sélection", "options", "formulaire", "ui"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [88, 22, 6], r: 5 },
    { kind: "line", points: [[10, 11, 6.1], [44, 11, 6.1]], strong: true },
    { kind: "line", points: [[70, 8, 6.1], [74, 12, 6.1], [78, 8, 6.1]], strong: true },
    { kind: "box", at: [0, 28, 0], size: [88, 66, 8], r: 6, group: "menu" },
    ...item(0, "menu"),
    ...item(1, "pick", true),
    ...item(2, "menu"),
    ...item(3, "menu"),
  ],
  groups: { pick: { move: [0, 0, 6] }, menu: { move: [0, -8, 0] } },
  mark: "pick",
};

export default figure;
