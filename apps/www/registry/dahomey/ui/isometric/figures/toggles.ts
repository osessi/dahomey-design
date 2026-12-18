import type { Figure, Part } from "../types";

const rows = [10, 30, 50];
const on = [false, true, false];

const figure: Figure = {
  slug: "toggles",
  title: "Interrupteurs",
  description: "Trois interrupteurs de réglage : celui sous le pointeur bascule de l'autre côté.",
  category: "interface",
  tags: ["interrupteur", "toggle", "réglages", "paramètres", "switch", "formulaire", "interface"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [62, 64, 4], r: 5 },
    ...rows.flatMap((y, i): Part[] => {
      const x0 = on[i] ? 38 : 22;
      return [
        { kind: "box", at: [14, y - 7, 4], size: [32, 14, 3], r: 7, inset: 1, tone: on[i] ? "accent" : "base" },
        { kind: "cyl", at: [x0, y, 7], radius: 5.6, h: 3, inset: 1, group: `k${i}` },
      ];
    }),
  ],
  groups: { k0: { move: [16, 0, 0] }, k1: { move: [-16, 0, 0] }, k2: { move: [16, 0, 0] } },
  mark: "k1",
};

export default figure;
