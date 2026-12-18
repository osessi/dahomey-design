import type { Figure, Part } from "../types";

// A form card: three input fields, a checkbox and a submit button.
const field = (y: number, g?: string): Part[] => [
  { kind: "line", points: [[12, y - 4, 4.1], [32, y - 4, 4.1]], group: g },
  { kind: "box", at: [10, y, 4], size: [80, 11, 1.6], r: 3, inset: 0.5, group: g },
  { kind: "line", points: [[15, y + 5.5, 5.7], [g ? 40 : 30, y + 5.5, 5.7]], group: g, strong: !!g },
];

const figure: Figure = {
  slug: "interface-form-fields",
  title: "Formulaire",
  description: "Une carte de formulaire, trois champs, une case à cocher et un bouton : le champ actif se soulève, le bouton s'enfonce.",
  category: "interface",
  tags: ["formulaire", "champs", "saisie", "inscription", "bouton", "ui"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [100, 110, 4], r: 6 },
    ...field(14),
    ...field(38, "focus"),
    ...field(62),
    { kind: "box", at: [10, 80, 4], size: [7, 7, 1.4], r: 1.5, inset: 0.4 },
    { kind: "line", points: [[11.5, 83.5, 5.5], [13, 85.5, 5.5], [16, 81.5, 5.5]], strong: true },
    { kind: "line", points: [[22, 83.5, 4.1], [56, 83.5, 4.1]] },
    { kind: "box", at: [10, 92, 4], size: [80, 12, 3.4], r: 4, group: "submit", tone: "accent" },
  ],
  groups: { focus: { move: [0, 0, 6] }, submit: { move: [0, 0, -2] } },
  mark: "focus",
};

export default figure;
